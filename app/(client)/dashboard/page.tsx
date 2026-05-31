'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getWorkoutTypeInfo } from '@/lib/workout-types'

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
type DashboardData = {
  plan: Plan | null
  logs: { workout_day_id: string }[]
  firstName: string
  sessionsPerWeek: number
}

const DAY_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳']

export default function DashboardPage() {
  const router = useRouter()
  const [dashData, setDashData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [showRebuildConfirm, setShowRebuildConfirm] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      const user = session?.user
      if (!user) { router.push('/login'); return }

      const [profileRes, clientRes] = await Promise.all([
        supabase.from('profiles').select('full_name').eq('id', user.id).single(),
        supabase.from('clients').select('id, sessions_per_week, onboarding_completed').eq('user_id', user.id).single(),
      ])

      const client = clientRes.data
      if (!client || !client.onboarding_completed) { router.push('/onboarding'); return }

      const startOfMonth = new Date()
      startOfMonth.setDate(1)
      startOfMonth.setHours(0, 0, 0, 0)

      const [planRes, logsRes] = await Promise.all([
        supabase
          .from('workout_plans')
          .select('id, name, workout_days(id, day_number, day_name, is_rest_day, order_index, exercises(id, name))')
          .eq('client_id', client.id)
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('workout_logs')
          .select('workout_day_id')
          .eq('client_id', client.id)
          .gte('completed_at', startOfMonth.toISOString()),
      ])

      setDashData({
        plan: planRes.data as Plan | null,
        logs: logsRes.data ?? [],
        firstName: profileRes.data?.full_name?.split(' ')[0] ?? 'אלוף',
        sessionsPerWeek: client.sessions_per_week ?? 4,
      })
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) {
    return (
      <div style={{ background: '#0c1018', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            width: 40, height: 40, borderRadius: '50%',
            border: '3px solid rgba(0,201,255,0.15)',
            borderTopColor: '#00c9ff',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  if (!dashData) return null

  const { plan, logs, firstName, sessionsPerWeek } = dashData

  // No plan yet — show CTA without redirecting (avoids onboarding↔dashboard loop)
  if (!plan) {
    return (
      <div dir="rtl" style={{ background: '#0c1018', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
        <div style={{ fontSize: '4rem', marginBottom: 20 }}>🤖</div>
        <h2 style={{ fontFamily: 'var(--font-bebas)', fontSize: '2rem', color: '#fff', letterSpacing: '0.04em', marginBottom: 12 }}>
          שלום, {firstName}!
        </h2>
        <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginBottom: 32, lineHeight: 1.7 }}>
          עדיין אין לך תוכנית אימון.<br />ניצור אחת עכשיו בעזרת AI.
        </p>
        <Link
          href="/onboarding"
          style={{
            padding: '14px 32px', borderRadius: 14, textDecoration: 'none',
            background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
            color: '#fff', fontFamily: 'var(--font-rubik)', fontWeight: 700,
            fontSize: '0.95rem', boxShadow: '0 0 28px rgba(0,201,255,0.25)',
          }}
        >
          🤖 צור תוכנית אימון
        </Link>
      </div>
    )
  }

  const todayDayNumber = new Date().getDay()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'בוקר טוב' : hour < 17 ? 'צהריים טובים' : 'ערב טוב'
  const completedDayIds = new Set(logs.map((l) => l.workout_day_id))
  const sortedDays = [...(plan.workout_days ?? [])].sort((a, b) => a.order_index - b.order_index)
  const expectedMonthly = sessionsPerWeek * 4
  const completedCount = logs.length
  const progressPct = Math.min(100, Math.round((completedCount / Math.max(1, expectedMonthly)) * 100))
  const todayWorkout = sortedDays.find((d) => d.day_number === todayDayNumber && !d.is_rest_day)

  return (
    <div dir="rtl" style={{ background: '#0c1018', minHeight: '100vh', paddingBottom: 88 }}>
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
              width: 32, height: 32, borderRadius: 10,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-bebas)', color: '#000', fontSize: '1rem', fontWeight: 700,
            }}
          >C</div>
          <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.2rem', letterSpacing: '0.1em', color: 'rgba(255,255,255,0.9)' }}>
            COACHAI
          </span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)', fontFamily: 'var(--font-rubik)' }}>
          {greeting}, {firstName}! 👋
        </p>
        <Link
          href="/chat"
          style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(0,201,255,0.1)', border: '1px solid rgba(0,201,255,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            textDecoration: 'none', fontSize: '1rem',
          }}
          title="צ׳אט עם המאמן"
        >💬</Link>
      </header>

      <div className="px-4 pt-6 space-y-6" style={{ maxWidth: 640, margin: '0 auto' }}>
        {/* Monthly Progress */}
        <div
          className="rounded-2xl p-5 auth-fade-in"
          style={{
            background: 'linear-gradient(135deg, rgba(0,201,255,0.07) 0%, rgba(59,130,246,0.04) 100%)',
            border: '1px solid rgba(0,201,255,0.15)',
          }}
        >
          <div className="flex items-end justify-between mb-4">
            <div>
              <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-rubik)', letterSpacing: '0.08em', marginBottom: 2 }}>
                ההתקדמות שלך החודש
              </p>
              <p style={{ fontFamily: 'var(--font-bebas)', fontSize: '3.8rem', color: '#fff', lineHeight: 1, letterSpacing: '0.02em' }}>
                {progressPct}<span style={{ fontSize: '1.4rem', color: '#00c9ff', marginRight: 2 }}>%</span>
              </p>
            </div>
            <div style={{ textAlign: 'left', paddingBottom: 4 }}>
              <p style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.8rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1 }}>
                {completedCount}/{expectedMonthly}
              </p>
              <p style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-rubik)' }}>אימונים הושלמו</p>
            </div>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 999, width: `${progressPct}%`,
              background: 'linear-gradient(90deg, #00c9ff, #3b82f6)',
              boxShadow: '0 0 10px rgba(0,201,255,0.5)',
            }} />
          </div>
        </div>

        {/* Week Grid */}
        <div className="auth-fade-in-1">
          <h2 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.3rem', color: 'rgba(255,255,255,0.6)', letterSpacing: '0.1em', marginBottom: '0.875rem' }}>
            תוכנית השבוע
          </h2>
          <div className="flex gap-2 overflow-x-auto" style={{ scrollbarWidth: 'none', paddingBottom: 4 }}>
            {sortedDays.map((day) => {
              const isToday = day.day_number === todayDayNumber
              const isDone = completedDayIds.has(day.id)
              const isRest = day.is_rest_day
              const wt = getWorkoutTypeInfo(day.day_name)

              const card = (
                <div
                  style={{
                    minWidth: 88, flexShrink: 0, padding: '12px 8px', borderRadius: 14,
                    textAlign: 'center', position: 'relative',
                    background: isRest ? 'rgba(255,255,255,0.02)' : isDone ? 'rgba(34,197,94,0.06)' : isToday ? 'rgba(0,201,255,0.09)' : 'rgba(255,255,255,0.04)',
                    border: isRest ? '1px solid rgba(255,255,255,0.05)' : isDone ? '1px solid rgba(34,197,94,0.2)' : isToday ? '1.5px solid rgba(0,201,255,0.55)' : '1px solid rgba(255,255,255,0.07)',
                    boxShadow: isToday ? '0 0 18px rgba(0,201,255,0.12)' : 'none',
                    cursor: isRest ? 'default' : 'pointer',
                    marginTop: isToday ? 10 : 0,
                  }}
                >
                  {isToday && (
                    <div style={{
                      position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)',
                      background: '#00c9ff', color: '#000', fontSize: '0.5rem',
                      fontFamily: 'var(--font-rubik)', fontWeight: 700,
                      padding: '2px 7px', borderRadius: 99, whiteSpace: 'nowrap', letterSpacing: '0.04em',
                    }}>היום</div>
                  )}
                  {isDone && !isRest && (
                    <div style={{
                      position: 'absolute', top: 6, left: 6, width: 15, height: 15,
                      borderRadius: '50%', background: 'rgba(34,197,94,0.25)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.55rem', color: '#22c55e',
                    }}>✓</div>
                  )}
                  <div style={{
                    fontFamily: 'var(--font-rubik)', fontSize: '0.7rem',
                    color: isRest ? 'rgba(255,255,255,0.2)' : isToday ? '#00c9ff' : 'rgba(255,255,255,0.5)',
                    marginBottom: 6, fontWeight: 500,
                  }}>{DAY_SHORT[day.day_number]}</div>
                  <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>
                    {isDone ? '✅' : isRest ? '😴' : wt.emoji}
                  </div>
                  <div style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.6rem', color: 'rgba(255,255,255,0.3)', lineHeight: 1.3 }}>
                    {isRest ? 'מנוחה' : `${day.exercises.length} תרגילים`}
                  </div>
                </div>
              )

              return isRest ? (
                <div key={day.id}>{card}</div>
              ) : (
                <Link key={day.id} href={`/dashboard/workout/${day.id}`} style={{ textDecoration: 'none' }}>
                  {card}
                </Link>
              )
            })}
          </div>
        </div>

        {/* Today's Workout CTA */}
        {todayWorkout && !completedDayIds.has(todayWorkout.id) && (
          <div className="auth-fade-in-2">
            <Link href={`/dashboard/workout/${todayWorkout.id}`} style={{ textDecoration: 'none' }}>
              <div style={{
                borderRadius: 18, padding: '18px 20px',
                background: 'linear-gradient(135deg, rgba(0,201,255,0.1) 0%, rgba(59,130,246,0.06) 100%)',
                border: '1px solid rgba(0,201,255,0.25)', boxShadow: '0 0 28px rgba(0,201,255,0.07)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(0,201,255,0.7)', marginBottom: 5, letterSpacing: '0.06em' }}>
                    💪 האימון של היום
                  </p>
                  <p style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.5rem', color: '#fff', letterSpacing: '0.04em', lineHeight: 1 }}>
                    {todayWorkout.day_name}
                  </p>
                  <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 5 }}>
                    {todayWorkout.exercises.length} תרגילים · לחץ להתחיל ←
                  </p>
                </div>
                <div style={{ fontSize: '2.5rem' }}>{getWorkoutTypeInfo(todayWorkout.day_name).emoji}</div>
              </div>
            </Link>
          </div>
        )}

        {todayWorkout && completedDayIds.has(todayWorkout.id) && (
          <div className="auth-fade-in-2" style={{
            borderRadius: 18, padding: '16px 20px',
            background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: 'rgba(34,197,94,0.8)', marginBottom: 3 }}>✅ כל הכבוד!</p>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.55)' }}>השלמת את האימון של היום</p>
            </div>
            <div style={{ fontSize: '2rem' }}>🎉</div>
          </div>
        )}

        {!todayWorkout && (
          <div className="auth-fade-in-2" style={{
            borderRadius: 18, padding: '16px 20px',
            background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <span style={{ fontSize: '2rem' }}>😴</span>
            <div>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)' }}>היום הוא יום מנוחה</p>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)', marginTop: 3 }}>הגוף שלך זקוק להתאוששות 💙</p>
            </div>
          </div>
        )}

        <p className="auth-fade-in-3" style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.2)', textAlign: 'center', paddingBottom: 8 }}>
          📋 {plan.name}
        </p>

        {/* Rebuild plan button */}
        <div className="auth-fade-in-3" style={{ paddingBottom: 16 }}>
          <button
            onClick={() => setShowRebuildConfirm(true)}
            style={{
              width: '100%', padding: '12px 20px', borderRadius: 14,
              background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-rubik)',
              fontSize: '0.82rem', cursor: 'pointer', transition: 'all 0.15s ease',
              letterSpacing: '0.02em',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; e.currentTarget.style.color = 'rgba(255,255,255,0.6)' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'rgba(255,255,255,0.35)' }}
          >
            🔄 בניית תוכנית אימונים חדשה
          </button>
        </div>
      </div>

      {/* Rebuild confirmation modal */}
      {showRebuildConfirm && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 60,
            background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 20px',
          }}
          onClick={e => e.target === e.currentTarget && setShowRebuildConfirm(false)}
        >
          <div
            dir="rtl"
            style={{
              width: '100%', maxWidth: 400,
              background: '#111827',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 20, padding: '28px 24px',
              animation: 'confirmUp 0.22s ease both',
            }}
          >
            <div style={{ fontSize: '2.2rem', textAlign: 'center', marginBottom: 16 }}>🔄</div>
            <h3 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.6rem', color: '#fff', letterSpacing: '0.04em', textAlign: 'center', marginBottom: 10 }}>
              בניית תוכנית חדשה
            </h3>
            <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 1.7, marginBottom: 28 }}>
              האם אתה בטוח שברצונך לבנות תוכנית חדשה?<br />
              התוכנית הנוכחית תוחלף.
            </p>
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={() => setShowRebuildConfirm(false)}
                style={{
                  flex: 1, padding: '12px', borderRadius: 12,
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                  color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-rubik)',
                  fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
                }}
              >
                לא
              </button>
              <button
                onClick={() => { setShowRebuildConfirm(false); router.push('/onboarding?rebuild=true') }}
                style={{
                  flex: 1, padding: '12px', borderRadius: 12,
                  background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
                  border: 'none', color: '#fff', fontFamily: 'var(--font-rubik)',
                  fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
                  boxShadow: '0 0 20px rgba(0,201,255,0.25)',
                }}
              >
                כן, בנה תוכנית חדשה
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes confirmUp {
          from { transform: scale(0.95) translateY(8px); opacity: 0; }
          to { transform: scale(1) translateY(0); opacity: 1; }
        }
      `}</style>

      {/* Chat FAB */}
      <Link
        href="/chat"
        style={{
          position: 'fixed', bottom: 24, left: 20, zIndex: 50,
          width: 52, height: 52, borderRadius: '50%',
          background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.25rem', textDecoration: 'none',
          boxShadow: '0 4px 20px rgba(0,201,255,0.35)',
        }}
        title="שאל את המאמן"
      >💬</Link>
    </div>
  )
}
