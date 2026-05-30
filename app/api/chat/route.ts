import { streamText } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const GOAL_MAP: Record<string, string> = {
  weight_loss: 'ירידה במשקל',
  muscle_gain: 'בניית שריר',
  general_fitness: 'כושר כללי',
  endurance: 'סיבולת',
}
const LEVEL_MAP: Record<string, string> = {
  beginner: 'מתחיל',
  intermediate: 'בינוני',
  advanced: 'מתקדם',
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { messages } = await request.json()

  const [clientRes, planRes] = await Promise.all([
    supabase
      .from('clients')
      .select('id, goal, fitness_level, physical_limitations')
      .eq('user_id', user.id)
      .single(),
    supabase.from('workout_plans').select('name').eq('is_active', true).single(),
  ])

  const client = clientRes.data
  const plan = planRes.data

  const systemPrompt = `אתה מאמן הכושר האישי של הלקוח, בשם איתי אביבי. אתה מקצועי, ידידותי, חם ומעודד.
פרטי הלקוח:
- מטרה: ${GOAL_MAP[client?.goal ?? ''] ?? 'כושר כללי'}
- רמת כושר: ${LEVEL_MAP[client?.fitness_level ?? ''] ?? 'בינוני'}
- תוכנית נוכחית: ${plan?.name ?? 'לא הוגדרה עדיין'}
${client?.physical_limitations ? `- מגבלות גופניות: ${client.physical_limitations}` : ''}

הנחיות:
- ענה תמיד בעברית
- תן עצות מקצועיות, מעשיות ומפורטות
- כשמדברים על תרגילים — תן הוראות ביצוע ברורות
- כשיש כאב או פציעה — היה זהיר ומקצועי, והמלץ לפנות לרופא במקרים חמורים
- שמור על טון חם ומעודד — אתה חבר שגם מאמן`

  // Save last user message (fire-and-forget)
  if (client) {
    const lastUser = [...messages].reverse().find(
      (m: { role: string }) => m.role === 'user'
    ) as { role: string; parts?: Array<{ type: string; text?: string }>; content?: unknown } | undefined
    const content =
      lastUser?.parts?.find((p) => p.type === 'text')?.text ??
      (typeof lastUser?.content === 'string' ? lastUser.content : '')
    if (content) {
      supabase.from('chat_messages').insert({
        client_id: client.id,
        role: 'user',
        content,
      }).then(() => {})
    }
  }

  const result = streamText({
    model: 'anthropic/claude-sonnet-4-6',
    system: systemPrompt,
    messages,
  })

  return result.toUIMessageStreamResponse()
}
