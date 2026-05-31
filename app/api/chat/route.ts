import { streamText, convertToModelMessages } from 'ai'
import { openai } from '@ai-sdk/openai'
import { getSessionUser } from '@/lib/supabase/server'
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
  try {
    const { user } = await getSessionUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { messages } = await request.json()

    // Fetch client + plan context — graceful fallback if Supabase is unreachable
    let clientData: { id: string; goal: string; fitness_level: string; physical_limitations: string | null } | null = null
    let planContext = 'תוכנית אימון לא נמצאה'

    try {
      const { createClient } = await import('@/lib/supabase/server')
      const supabase = await createClient()

      const { data: client } = await supabase
        .from('clients')
        .select('id, goal, fitness_level, physical_limitations')
        .eq('user_id', user.id)
        .single()

      clientData = client

      if (client) {
        const { data: plan } = await supabase
          .from('workout_plans')
          .select('name, workout_days(day_name, is_rest_day, order_index, exercises(name, sets, reps, rest_seconds))')
          .eq('client_id', client.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (plan) {
          planContext = `תוכנית: ${plan.name}`
          const trainingDays = (plan.workout_days as Array<{
            day_name: string; is_rest_day: boolean; order_index: number
            exercises: Array<{ name: string; sets: number; reps: string; rest_seconds: number }>
          }>)
            ?.filter(d => !d.is_rest_day)
            .sort((a, b) => a.order_index - b.order_index) ?? []

          for (const day of trainingDays) {
            planContext += `\n${day.day_name}:`
            for (const ex of day.exercises ?? []) {
              planContext += `\n  • ${ex.name} — ${ex.sets}×${ex.reps}`
            }
          }
        }

        // Save user message (fire-and-forget, ignore errors)
        const lastUser = [...messages].reverse().find((m: { role: string }) => m.role === 'user') as {
          role: string; parts?: Array<{ type: string; text?: string }>; content?: unknown
        } | undefined
        const content =
          lastUser?.parts?.find(p => p.type === 'text')?.text ??
          (typeof lastUser?.content === 'string' ? lastUser.content : '')
        if (content) {
          void supabase.from('chat_messages').insert({ client_id: client.id, role: 'user', content })
        }
      }
    } catch {
      // Context fetch failed — AI answers without personalization
    }

    const systemPrompt = `אתה מאמן הכושר האישי בשם איתי אביבי. אתה מקצועי, ידידותי וחם.

פרטי הלקוח:
- מטרה: ${GOAL_MAP[clientData?.goal ?? ''] ?? 'כושר כללי'}
- רמת כושר: ${LEVEL_MAP[clientData?.fitness_level ?? ''] ?? 'בינוני'}
${clientData?.physical_limitations ? `- מגבלות: ${clientData.physical_limitations}` : ''}

${planContext}

הנחיות:
- ענה תמיד בעברית
- תן עצות מקצועיות ומעשיות
- כשמדברים על תרגיל מהתוכנית — התייחס לפרטים הספציפיים
- כשיש כאב או פציעה — המלץ לפנות לרופא במקרים חמורים
- טון חם ומעודד`

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: systemPrompt,
      messages: await convertToModelMessages(messages),
    })

    return result.toUIMessageStreamResponse()
  } catch (err) {
    console.error('[chat] error:', err)
    return NextResponse.json({ error: 'שגיאה בצ׳אט. נסה שוב.' }, { status: 500 })
  }
}
