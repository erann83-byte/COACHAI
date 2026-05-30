import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

type Exercise = { id: string; name: string }
type WorkoutDay = {
  id: string
  day_number: number
  day_name: string
  is_rest_day: boolean
  order_index: number
  exercises: Exercise[]
}
type Plan = { id: string; name: string; workout_days: WorkoutDay[] }

const DAY_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [profileRes, clientRes] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user.id).single(),
    supabase.from('clients').select('id, sessions_per_week').eq('user_id', user.id).single(),
  ])

  const client = clientRes.data
  if (!client) redirect('/onboarding')

  const planRes = await supabase
    .from('workout_plans')
    .select(
      'id, name, workout_days(id, day_number, day_name, is_rest_day, order_index, exercises(id, name))'
    )
    .eq('client_id', client.id)
    .eq('is_active', true)
    .single()

  const plan = planRes.data as Plan | null
  if (!plan) redirect('/onboarding')

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const { data: logs } = await supabase
    .from('workout_logs')
    .select('workout_day_id')
    .eq('client_id', client.id)
    .gte('completed_at', startOfMonth.toISOString())

  // Computed
  const todayDayNumber = new Date().getDay()
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? 'בוקר טוב' : hour < 17 ? 'צהריים טובים' : 'ערב טוב'
  const firstName =
    profileRes.data?.full_name?.split(' ')[0] ?? 'אלוף'
  const completedDayIds = new Set(
    (logs ?? []).map((l: { workout_day_id: string }) => l.workout_day_id)
  )
  const sortedDays = [...(plan.workout_days ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  )
  const sessionsPerWeek = client.sessions_per_week ?? 4
  const expectedMonthly = sessionsPerWeek * 4
  const completedCount = logs?.length ?? 0
  const progressPct = Math.min(
    100,
    Math.round((completedCount / Math.max(1, expectedMonthly)) * 100)
  )
  const todayWorkout = sortedDays.find(
    (d) => d.day_number === todayDayNumber && !d.is_rest_day
  )

  return (
    <div
      dir="rtl"
      style={{ background: '#0c1018', minHeight: '100vh', paddingBottom: 88 }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-4 py-3"
        style={{
          background: 'rgba(12,16,24,0.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div className="flex items-center gap-2">
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-bebas)',
              color: '#000',
              fontSize: '1rem',
              fontWeight: 700,
            }}
          >
            C
          </div>
          <span
            style={{
              fontFamily: 'var(--font-bebas)',
              fontSize: '1.2rem',
              letterSpacing: '0.1em',
              color: 'rgba(255,255,255,0.9)',
            }}
          >
            COACHAI
          </span>
        </div>
        <p
          style={{
            fontSize: '0.85rem',
            color: 'rgba(255,255,255,0.5)',
            fontFamily: 'var(--font-rubik)',
          }}
        >
          {greeting}, {firstName}! 👋
        </p>
        <Link
          href="/chat"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(0,201,255,0.1)',
            border: '1px solid rgba(0,201,255,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            fontSize: '1rem',
          }}
          title="צ׳אט עם המאמן"
        >
          💬
        </Link>
      </header>

      <div
        className="px-4 pt-6 space-y-6"
        style={{ maxWidth: 640, margin: '0 auto' }}
      >
        {/* Monthly Progress */}
        <div
          className="rounded-2xl p-5 auth-fade-in"
          style={{
            background:
              'linear-gradient(135deg, rgba(0,201,255,0.07) 0%, rgba(59,130,246,0.04) 100%)',
            border: '1px solid rgba(0,201,255,0.15)',
          }}
        >
          <div className="flex items-end justify-between mb-4">
            <div>
              <p
                style={{
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.4)',
                  fontFamily: 'var(--font-rubik)',
                  letterSpacing: '0.08em',
                  marginBottom: 2,
                }}
              >
                ההתקדמות שלך החודש
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-bebas)',
                  fontSize: '3.8rem',
                  color: '#fff',
                  lineHeight: 1,
                  letterSpacing: '0.02em',
                }}
              >
                {progressPct}
                <span
                  style={{
                    fontSize: '1.4rem',
                    color: '#00c9ff',
                    marginRight: 2,
                  }}
                >
                  %
                </span>
              </p>
            </div>
            <div style={{ textAlign: 'left', paddingBottom: 4 }}>
              <p
                style={{
                  fontFamily: 'var(--font-bebas)',
                  fontSize: '1.8rem',
                  color: 'rgba(255,255,255,0.7)',
                  lineHeight: 1,
                }}
              >
                {completedCount}/{expectedMonthly}
              </p>
              <p
                style={{
                  fontSize: '0.7rem',
                  color: 'rgba(255,255,255,0.3)',
                  fontFamily: 'var(--font-rubik)',
                }}
              >
                אימונים הושלמו
              </p>
            </div>
          </div>
          <div
            style={{
              height: 6,
              background: 'rgba(255,255,255,0.07)',
              borderRadius: 999,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 999,
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #00c9ff, #3b82f6)',
                boxShadow: '0 0 10px rgba(0,201,255,0.5)',
              }}
            />
          </div>
        </div>

        {/* Week Grid */}
        <div className="auth-fade-in-1">
          <h2
            style={{
              fontFamily: 'var(--font-bebas)',
              fontSize: '1.3rem',
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '0.1em',
              marginBottom: '0.875rem',
            }}
          >
            תוכנית השבוע
          </h2>
          <div
            className="flex gap-2 overflow-x-auto"
            style={{ scrollbarWidth: 'none', paddingBottom: 4 }}
          >
            {sortedDays.map((day) => {
              const isToday = day.day_number === todayDayNumber
              const isDone = completedDayIds.has(day.id)
              const isRest = day.is_rest_day

              const cardContent = (
                <div
                  key={day.id}
                  style={{
                    minWidth: 88,
                    flexShrink: 0,
                    padding: '12px 8px',
                    borderRadius: 14,
                    textAlign: 'center',
                    position: 'relative',
                    background: isRest
                      ? 'rgba(255,255,255,0.02)'
                      : isDone
                      ? 'rgba(34,197,94,0.06)'
                      : isToday
                      ? 'rgba(0,201,255,0.09)'
                      : 'rgba(255,255,255,0.04)',
                    border: isRest
                      ? '1px solid rgba(255,255,255,0.05)'
                      : isDone
                      ? '1px solid rgba(34,197,94,0.2)'
                      : isToday
                      ? '1.5px solid rgba(0,201,255,0.55)'
                      : '1px solid rgba(255,255,255,0.07)',
                    boxShadow: isToday
                      ? '0 0 18px rgba(0,201,255,0.12)'
                      : 'none',
                    cursor: isRest ? 'default' : 'pointer',
                    marginTop: isToday ? 10 : 0,
                  }}
                >
                  {isToday && (
                    <div
                      style={{
                        position: 'absolute',
                        top: -10,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: '#00c9ff',
                        color: '#000',
                        fontSize: '0.5rem',
                        fontFamily: 'var(--font-rubik)',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 99,
                        whiteSpace: 'nowrap',
                        letterSpacing: '0.04em',
                      }}
                    >
                      היום
                    </div>
                  )}
                  {isDone && !isRest && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 6,
                        left: 6,
                        width: 15,
                        height: 15,
                        borderRadius: '50%',
                        background: 'rgba(34,197,94,0.25)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.55rem',
                        color: '#22c55e',
                      }}
                    >
                      ✓
                    </div>
                  )}
                  <div
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.7rem',
                      color: isRest
                        ? 'rgba(255,255,255,0.2)'
                        : isToday
                        ? '#00c9ff'
                        : 'rgba(255,255,255,0.5)',
                      marginBottom: 6,
                      fontWeight: 500,
                    }}
                  >
                    {DAY_SHORT[day.day_number]}
                  </div>
                  <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>
                    {isDone ? '✅' : isRest ? '😴' : '💪'}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.6rem',
                      color: 'rgba(255,255,255,0.3)',
                      lineHeight: 1.3,
                    }}
                  >
                    {isRest ? 'מנוחה' : `${day.exercises.length} תרגילים`}
                  </div>
                </div>
              )

              return isRest ? (
                <div key={day.id}>{cardContent}</div>
              ) : (
                <Link
                  key={day.id}
                  href={`/dashboard/workout/${day.id}`}
                  style={{ textDecoration: 'none' }}
                >
                  {cardContent}
                </Link>
              )
            })}
          </div>
        </div>

        {/* Today's Workout CTA */}
        {todayWorkout && !completedDayIds.has(todayWorkout.id) && (
          <div className="auth-fade-in-2">
            <Link
              href={`/dashboard/workout/${todayWorkout.id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                style={{
                  borderRadius: 18,
                  padding: '18px 20px',
                  background:
                    'linear-gradient(135deg, rgba(0,201,255,0.1) 0%, rgba(59,130,246,0.06) 100%)',
                  border: '1px solid rgba(0,201,255,0.25)',
                  boxShadow: '0 0 28px rgba(0,201,255,0.07)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <p
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.7rem',
                      color: 'rgba(0,201,255,0.7)',
                      marginBottom: 5,
                      letterSpacing: '0.06em',
                    }}
                  >
                    💪 האימון של היום
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-bebas)',
                      fontSize: '1.5rem',
                      color: '#fff',
                      letterSpacing: '0.04em',
                      lineHeight: 1,
                    }}
                  >
                    {todayWorkout.day_name}
                  </p>
                  <p
                    style={{
                      fontFamily: 'var(--font-rubik)',
                      fontSize: '0.75rem',
                      color: 'rgba(255,255,255,0.4)',
                      marginTop: 5,
                    }}
                  >
                    {todayWorkout.exercises.length} תרגילים · לחץ להתחיל ←
                  </p>
                </div>
                <div style={{ fontSize: '2.5rem' }}>🏋️</div>
              </div>
            </Link>
          </div>
        )}

        {todayWorkout && completedDayIds.has(todayWorkout.id) && (
          <div
            className="auth-fade-in-2"
            style={{
              borderRadius: 18,
              padding: '16px 20px',
              background: 'rgba(34,197,94,0.06)',
              border: '1px solid rgba(34,197,94,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.8rem',
                  color: 'rgba(34,197,94,0.8)',
                  marginBottom: 3,
                }}
              >
                ✅ כל הכבוד!
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.9rem',
                  color: 'rgba(255,255,255,0.55)',
                }}
              >
                השלמת את האימון של היום
              </p>
            </div>
            <div style={{ fontSize: '2rem' }}>🎉</div>
          </div>
        )}

        {!todayWorkout && (
          <div
            className="auth-fade-in-2"
            style={{
              borderRadius: 18,
              padding: '16px 20px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span style={{ fontSize: '2rem' }}>😴</span>
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.9rem',
                  color: 'rgba(255,255,255,0.5)',
                }}
              >
                היום הוא יום מנוחה
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.25)',
                  marginTop: 3,
                }}
              >
                הגוף שלך זקוק להתאוששות 💙
              </p>
            </div>
          </div>
        )}

        {/* Plan name footer */}
        <p
          className="auth-fade-in-3"
          style={{
            fontFamily: 'var(--font-rubik)',
            fontSize: '0.7rem',
            color: 'rgba(255,255,255,0.2)',
            textAlign: 'center',
            paddingBottom: 8,
          }}
        >
          📋 {plan.name}
        </p>
      </div>

      {/* Chat FAB */}
      <Link
        href="/chat"
        style={{
          position: 'fixed',
          bottom: 24,
          left: 20,
          zIndex: 50,
          width: 52,
          height: 52,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.25rem',
          textDecoration: 'none',
          boxShadow: '0 4px 20px rgba(0,201,255,0.35)',
        }}
        title="שאל את המאמן"
      >
        💬
      </Link>
    </div>
  )
}
