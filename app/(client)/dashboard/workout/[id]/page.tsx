import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import ExerciseItem from '@/components/client/ExerciseItem'
import WorkoutCompleteModal from '@/components/client/WorkoutCompleteModal'

type Exercise = {
  id: string
  name: string
  sets: number
  reps: string
  rest_seconds: number
  instructions: string
  order_index: number
}
type WorkoutDay = {
  id: string
  day_number: number
  day_name: string
  is_rest_day: boolean
  exercises: Exercise[]
}

export default async function WorkoutDetailPage(props: {
  params: Promise<{ id: string }>
}) {
  const { id } = await props.params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: workoutDay } = await supabase
    .from('workout_days')
    .select(
      'id, day_number, day_name, is_rest_day, exercises(id, name, sets, reps, rest_seconds, instructions, order_index)'
    )
    .eq('id', id)
    .single()

  if (!workoutDay) notFound()
  const day = workoutDay as WorkoutDay

  // Check if already logged today
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const { data: todayLog } = await supabase
    .from('workout_logs')
    .select('id')
    .eq('workout_day_id', id)
    .gte('completed_at', today.toISOString())
    .maybeSingle()

  const isCompletedToday = !!todayLog
  const sortedExercises = [...(day.exercises ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  )
  const totalSets = sortedExercises.reduce((sum, e) => sum + e.sets, 0)

  return (
    <div
      dir="rtl"
      style={{ background: '#0c1018', minHeight: '100vh', paddingBottom: 90 }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3.5"
        style={{
          background: 'rgba(12,16,24,0.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <Link
          href="/dashboard"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            fontSize: '1rem',
            color: 'rgba(255,255,255,0.6)',
            flexShrink: 0,
          }}
        >
          ←
        </Link>
        <h1
          style={{
            fontFamily: 'var(--font-bebas)',
            fontSize: '1.3rem',
            color: '#fff',
            letterSpacing: '0.04em',
            lineHeight: 1,
          }}
        >
          {day.day_name}
        </h1>
      </header>

      <div
        className="px-4 pt-5 space-y-4"
        style={{ maxWidth: 640, margin: '0 auto' }}
      >
        {/* Stats chips */}
        <div className="flex gap-2.5 auth-fade-in">
          {[
            { value: sortedExercises.length, label: 'תרגילים' },
            { value: totalSets, label: 'סטים' },
            { value: '~45', label: 'דקות' },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                background: 'rgba(0,201,255,0.06)',
                border: '1px solid rgba(0,201,255,0.12)',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-bebas)',
                  fontSize: '1.5rem',
                  color: '#00c9ff',
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.65rem',
                  color: 'rgba(255,255,255,0.35)',
                  marginTop: 2,
                }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Exercise list */}
        <div className="space-y-2.5 auth-fade-in-1">
          {sortedExercises.map((exercise, idx) => (
            <ExerciseItem
              key={exercise.id}
              exercise={exercise}
              index={idx + 1}
            />
          ))}
        </div>

        {sortedExercises.length === 0 && (
          <div
            className="auth-fade-in"
            style={{
              textAlign: 'center',
              padding: '40px 20px',
              color: 'rgba(255,255,255,0.3)',
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.875rem',
            }}
          >
            אין תרגילים לאימון זה
          </div>
        )}
      </div>

      {/* Floating completion bar */}
      <WorkoutCompleteModal
        workoutDayId={day.id}
        isCompletedToday={isCompletedToday}
      />
    </div>
  )
}
