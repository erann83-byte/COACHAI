import { generateObject } from 'ai'
import { openai } from '@ai-sdk/openai'
import { z } from 'zod'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/supabase/server'

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'ירידה במשקל ושריפת שומן',
  muscle_gain: 'בניית שריר ועלייה במסה',
  general_fitness: 'שיפור כושר כללי',
  endurance: 'שיפור סיבולת',
}

const LEVEL_LABELS: Record<string, string> = {
  beginner: 'מתחיל (פחות משנה של אימונים)',
  intermediate: 'בינוני (1–3 שנים)',
  advanced: 'מתקדם (מעל 3 שנים)',
}

const DAY_NAMES: Record<number, string> = {
  0: 'ראשון', 1: 'שני', 2: 'שלישי', 3: 'רביעי',
  4: 'חמישי', 5: 'שישי', 6: 'שבת',
}

const planSchema = z.object({
  name: z.string().describe('שם התוכנית בעברית, למשל: "תוכנית כוח לבינוניים — 4 ימים"'),
  description: z.string().describe('תיאור קצר של התוכנית בעברית'),
  days: z.array(
    z.object({
      day_number: z.number().describe('מספר היום בשבוע 0-6 (0=ראשון)'),
      day_name: z.string().describe('שם יום האימון, למשל: "יום א׳ — חזה וטריצפס"'),
      is_rest_day: z.boolean(),
      order_index: z.number(),
      exercises: z.array(
        z.object({
          name: z.string().describe('שם התרגיל בעברית'),
          sets: z.number(),
          reps: z.string().describe('חזרות, למשל: "12" או "10-12"'),
          rest_seconds: z.number().describe('הפסקה בשניות'),
          instructions: z.string().describe('הוראות ביצוע קצרות בעברית'),
          order_index: z.number(),
        })
      ),
    })
  ).describe('7 ימים בשבוע — כולל ימי מנוחה'),
})

export async function POST(request: Request) {
  try {
    // Auth check via local JWT read (no network call needed)
    const { user } = await getSessionUser()
    if (!user) {
      return NextResponse.json({ error: 'לא מחובר' }, { status: 401 })
    }

    const body = await request.json()
    const { goal, fitnessLevel, availableDays, limitations } = body as {
      goal: string
      fitnessLevel: string
      availableDays: number[]
      limitations: string
    }

    const daysList = availableDays.map((d) => DAY_NAMES[d]).join(', ')

    // Generate plan with OpenAI — pure AI, no DB calls
    const { object: plan } = await generateObject({
      model: openai('gpt-4o-mini'),
      schema: planSchema,
      system:
        'אתה מאמן כושר מקצועי בשם איתי אביבי. אתה יוצר תוכניות אימון מותאמות אישית בעברית. ' +
        'תוכניות האימון שלך מקצועיות, מאוזנות ומביאות תוצאות. ' +
        'כל תרגיל מגיע עם הוראות ביצוע ברורות. ' +
        'ודא שהתוכנית כוללת בדיוק 7 ימים עם ימי אימון וימי מנוחה מחושבים היטב.',
      prompt:
        `צור תוכנית אימון שבועית עבור:
- מטרה: ${GOAL_LABELS[goal] ?? goal}
- רמת כושר: ${LEVEL_LABELS[fitnessLevel] ?? fitnessLevel}
- ימי אימון: ${daysList} (${availableDays.length} ימים בשבוע)
${limitations ? `- מגבלות/פציעות: ${limitations}` : '- אין מגבלות'}

הנחיות:
- ימי האימון הם רק בימים: ${daysList}
- שאר הימים הם ימי מנוחה
- לכל יום אימון: 4-6 תרגילים
- התאם את העצימות לרמת הכושר
- הוסף הוראות ביצוע קצרות ומועילות לכל תרגיל
- שמות תרגילים בעברית`,
    })

    // Return the generated plan — browser will save to Supabase directly
    return NextResponse.json({ plan })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('[generate-plan] AI error:', err)
    return NextResponse.json(
      { error: 'שגיאה ביצירת התוכנית. נסה שוב.', debug: message },
      { status: 500 }
    )
  }
}
