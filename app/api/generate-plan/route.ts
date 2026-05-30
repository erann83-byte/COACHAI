import { generateObject } from 'ai'
import { z } from 'zod'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'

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
      ).default([]),
    })
  ).describe('7 ימים בשבוע — כולל ימי מנוחה'),
})

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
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

    // Get trainer profile ID for the plan
    const service = createServiceClient()
    const { data: trainer } = await service
      .from('profiles')
      .select('id')
      .eq('role', 'trainer')
      .single()

    const { data: clientRecord } = await service
      .from('clients')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!clientRecord) {
      return NextResponse.json({ error: 'לא נמצא רשומת לקוח' }, { status: 404 })
    }

    const daysList = availableDays.map((d) => DAY_NAMES[d]).join(', ')

    // Generate with Claude via Vercel AI Gateway
    const { object: plan } = await generateObject({
      model: 'anthropic/claude-sonnet-4-6',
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

    // Save to Supabase using service client (bypasses RLS)
    const { data: savedPlan, error: planErr } = await service
      .from('workout_plans')
      .insert({
        client_id: clientRecord.id,
        trainer_id: trainer?.id ?? null,
        name: plan.name,
        description: plan.description,
        is_active: true,
      })
      .select('id')
      .single()

    if (planErr || !savedPlan) {
      console.error('Plan insert error:', planErr)
      return NextResponse.json({ error: 'שגיאה בשמירת התוכנית' }, { status: 500 })
    }

    // Insert workout days and exercises
    for (const day of plan.days) {
      const { data: savedDay, error: dayErr } = await service
        .from('workout_days')
        .insert({
          plan_id: savedPlan.id,
          day_number: day.day_number,
          day_name: day.day_name,
          is_rest_day: day.is_rest_day,
          order_index: day.order_index,
        })
        .select('id')
        .single()

      if (dayErr || !savedDay) continue

      if (!day.is_rest_day && day.exercises.length > 0) {
        await service.from('exercises').insert(
          day.exercises.map((ex) => ({
            workout_day_id: savedDay.id,
            name: ex.name,
            sets: ex.sets,
            reps: ex.reps,
            rest_seconds: ex.rest_seconds,
            instructions: ex.instructions,
            order_index: ex.order_index,
          }))
        )
      }
    }

    // Update client profile with onboarding data and mark complete
    await service
      .from('clients')
      .update({
        goal,
        fitness_level: fitnessLevel,
        available_days: availableDays,
        physical_limitations: limitations || null,
        sessions_per_week: availableDays.length,
        onboarding_completed: true,
      })
      .eq('id', clientRecord.id)

    return NextResponse.json({ plan })
  } catch (err) {
    console.error('generate-plan error:', err)
    return NextResponse.json(
      { error: 'שגיאה ביצירת התוכנית. נסה שוב.' },
      { status: 500 }
    )
  }
}
