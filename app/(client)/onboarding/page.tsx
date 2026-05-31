'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

// ── Types ──────────────────────────────────────────────────────────────
type Exercise = {
  name: string
  sets: number
  reps: string
  rest_seconds: number
  instructions: string
  order_index: number
}
type WorkoutDay = {
  id?: string
  day_number: number
  day_name: string
  is_rest_day: boolean
  order_index: number
  exercises: Exercise[]
}
type GeneratedPlan = {
  name: string
  description: string
  days: WorkoutDay[]
}

// ── Constants ──────────────────────────────────────────────────────────
const GOALS = [
  { id: 'weight_loss',     emoji: '🔥', title: 'ירידה במשקל', desc: 'שריפת שומן וחיטוב הגוף' },
  { id: 'muscle_gain',     emoji: '💪', title: 'בניית שריר',  desc: 'עלייה במסת שריר וכוח' },
  { id: 'general_fitness', emoji: '🏃', title: 'כושר כללי',  desc: 'שיפור הכושר הכללי' },
  { id: 'endurance',       emoji: '🚴', title: 'סיבולת',      desc: 'שיפור יכולת הסיבולת' },
]

const FITNESS_LEVELS = [
  { id: 'beginner',     emoji: '🌱', title: 'מתחיל',  desc: 'פחות משנה של אימונים' },
  { id: 'intermediate', emoji: '⚡', title: 'בינוני',  desc: '1–3 שנים של אימונים' },
  { id: 'advanced',     emoji: '🔥', title: 'מתקדם',  desc: 'מעל 3 שנים' },
]

const DAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']

const LOADING_MSGS = [
  'מנתח את הפרופיל שלך...',
  'יוצר תוכנית מותאמת אישית...',
  'מתכנן ימי אימון...',
  'מכין רשימת תרגילים...',
  'מסיים ומשמר...',
]

const STEP_LABELS = ['המטרה שלך', 'רמת כושר', 'פרטים', 'יצירת תוכנית']

// ── Goal labels (for summary display) ─────────────────────────────────
const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'ירידה במשקל 🔥',
  muscle_gain: 'בניית שריר 💪',
  general_fitness: 'כושר כללי 🏃',
  endurance: 'סיבולת 🚴',
}
const LEVEL_LABELS: Record<string, string> = {
  beginner: 'מתחיל 🌱',
  intermediate: 'בינוני ⚡',
  advanced: 'מתקדם 🔥',
}

// ── Helpers ─────────────────────────────────────────────────────────────
function SelectionCard({
  active,
  emoji,
  title,
  desc,
  onClick,
}: {
  active: boolean
  emoji: string
  title: string
  desc: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative p-5 rounded-2xl text-right transition-all duration-200 w-full"
      style={{
        background: active ? 'rgba(0,201,255,0.07)' : 'rgba(255,255,255,0.03)',
        border: active
          ? '1.5px solid rgba(0,201,255,0.55)'
          : '1.5px solid rgba(255,255,255,0.07)',
        boxShadow: active
          ? '0 0 24px rgba(0,201,255,0.1), inset 0 0 24px rgba(0,201,255,0.04)'
          : 'none',
        cursor: 'pointer',
      }}
    >
      {active && (
        <div
          className="absolute top-3 left-3 w-2 h-2 rounded-full"
          style={{ background: '#00c9ff' }}
        />
      )}
      <div className="text-3xl mb-2">{emoji}</div>
      <div
        className="text-base font-semibold mb-1"
        style={{
          fontFamily: 'var(--font-rubik)',
          color: active ? '#00c9ff' : '#e2e8f0',
        }}
      >
        {title}
      </div>
      <div
        className="text-xs leading-relaxed"
        style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-rubik)' }}
      >
        {desc}
      </div>
    </button>
  )
}

// ── Main Component ──────────────────────────────────────────────────────
export default function OnboardingPage() {
  return (
    <Suspense>
      <OnboardingContent />
    </Suspense>
  )
}

function OnboardingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const isRebuild = searchParams.get('rebuild') === 'true'
  const [step, setStep] = useState(1)
  const [goal, setGoal] = useState('')
  const [fitnessLevel, setFitnessLevel] = useState('')
  const [availableDays, setAvailableDays] = useState<number[]>([])
  const [limitations, setLimitations] = useState('')
  const [checking, setChecking] = useState(true)
  const [loading, setLoading] = useState(false)
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0)
  const [plan, setPlan] = useState<GeneratedPlan | null>(null)
  const [error, setError] = useState('')

  // Redirect to dashboard if onboarding already completed (skip if rebuild mode)
  useEffect(() => {
    if (isRebuild) { setChecking(false); return }
    const check = async () => {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { setChecking(false); return }
      const { data: client } = await supabase
        .from('clients')
        .select('onboarding_completed')
        .eq('user_id', session.user.id)
        .single()
      if (client?.onboarding_completed) {
        router.replace('/dashboard')
      } else {
        setChecking(false)
      }
    }
    check()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (checking) {
    return (
      <div style={{ background: '#0c1018', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          border: '3px solid rgba(0,201,255,0.15)', borderTopColor: '#00c9ff',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    )
  }

  function toggleDay(idx: number) {
    setAvailableDays((prev) =>
      prev.includes(idx) ? prev.filter((d) => d !== idx) : [...prev, idx]
    )
  }

  async function generatePlan() {
    setLoading(true)
    setError('')
    const interval = setInterval(() => {
      setLoadingMsgIdx((i) => (i + 1) % LOADING_MSGS.length)
    }, 1800)

    try {
      // Step 1: Generate plan with AI (server-side, no Supabase)
      const res = await fetch('/api/generate-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, fitnessLevel, availableDays, limitations }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'שגיאה ביצירת התוכנית')

      const generatedPlan = data.plan as GeneratedPlan

      // Step 2: Save to Supabase from browser (browser→Supabase bypasses corporate proxy)
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      const user = session?.user
      if (!user) throw new Error('לא מחובר — אין session')

      const { data: clientRecord } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!clientRecord) throw new Error('לא נמצא רשומת לקוח')

      // In rebuild mode: deactivate existing active plans
      if (isRebuild) {
        await supabase
          .from('workout_plans')
          .update({ is_active: false })
          .eq('client_id', clientRecord.id)
          .eq('is_active', true)
      }

      const { data: savedPlan, error: planErr } = await supabase
        .from('workout_plans')
        .insert({ client_id: clientRecord.id, trainer_id: null, name: generatedPlan.name, description: generatedPlan.description, is_active: true })
        .select('id')
        .single()
      if (planErr || !savedPlan) throw new Error('שגיאה בשמירת התוכנית')

      const savedDayIds: Record<number, string> = {}

      for (const day of generatedPlan.days) {
        const { data: savedDay } = await supabase
          .from('workout_days')
          .insert({ plan_id: savedPlan.id, day_number: day.day_number, day_name: day.day_name, is_rest_day: day.is_rest_day, order_index: day.order_index })
          .select('id')
          .single()
        if (!savedDay) continue

        savedDayIds[day.order_index] = savedDay.id

        if (!day.is_rest_day && day.exercises.length > 0) {
          await supabase.from('exercises').insert(
            day.exercises.map((ex) => ({ workout_day_id: savedDay.id, name: ex.name, sets: ex.sets, reps: ex.reps, rest_seconds: ex.rest_seconds, instructions: ex.instructions, order_index: ex.order_index }))
          )
        }
      }

      await supabase
        .from('clients')
        .update({ goal, fitness_level: fitnessLevel, available_days: availableDays, physical_limitations: limitations || null, sessions_per_week: availableDays.length, onboarding_completed: true })
        .eq('user_id', user.id)

      // Enrich plan with saved IDs so preview cards are clickable
      setPlan({
        ...generatedPlan,
        days: generatedPlan.days.map((d) => ({ ...d, id: savedDayIds[d.order_index] })),
      })
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'שגיאה. נסה שוב.')
    } finally {
      clearInterval(interval)
      setLoading(false)
    }
  }

  const canProceed =
    (step === 1 && goal !== '') ||
    (step === 2 && fitnessLevel !== '') ||
    (step === 3 && availableDays.length > 0) ||
    step === 4

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-start py-10 px-4"
      style={{ background: '#0c1018' }}
      dir="rtl"
    >
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-10">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center text-black font-black"
          style={{
            background: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
            fontFamily: 'var(--font-bebas)',
            fontSize: '1.1rem',
          }}
        >
          C
        </div>
        <span
          className="text-xl tracking-[0.15em] text-white/90"
          style={{ fontFamily: 'var(--font-bebas)' }}
        >
          COACHAI
        </span>
      </div>

      {/* Progress Stepper */}
      <div className="w-full max-w-xl mb-10">
        <div className="flex items-center justify-between relative">
          {/* Connecting lines */}
          <div
            className="absolute top-4 right-[12.5%] left-[12.5%] h-px"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          />
          <div
            className="absolute top-4 right-[12.5%] h-px transition-all duration-500"
            style={{
              background: 'linear-gradient(90deg, #00c9ff, #3b82f6)',
              width: `${((step - 1) / 3) * 75}%`,
              left: 'auto',
              right: '12.5%',
              // We want to fill from right in RTL, so let's use left direction
            }}
          />
          {STEP_LABELS.map((label, i) => {
            const n = i + 1
            const done = step > n
            const active = step === n
            return (
              <div key={label} className="flex flex-col items-center gap-2 z-10">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300"
                  style={{
                    background: done
                      ? '#00c9ff'
                      : active
                      ? 'rgba(0,201,255,0.15)'
                      : 'rgba(255,255,255,0.05)',
                    border: active
                      ? '2px solid #00c9ff'
                      : done
                      ? 'none'
                      : '2px solid rgba(255,255,255,0.1)',
                    color: done ? '#000' : active ? '#00c9ff' : 'rgba(255,255,255,0.3)',
                    boxShadow: active ? '0 0 12px rgba(0,201,255,0.4)' : 'none',
                    fontFamily: 'var(--font-rubik)',
                  }}
                >
                  {done ? '✓' : n}
                </div>
                <span
                  className="text-xs hidden sm:block"
                  style={{
                    color: active
                      ? '#00c9ff'
                      : done
                      ? 'rgba(255,255,255,0.5)'
                      : 'rgba(255,255,255,0.25)',
                    fontFamily: 'var(--font-rubik)',
                  }}
                >
                  {label}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="w-full max-w-xl auth-fade-in" key={step}>

        {/* ── Step 1: Goal ── */}
        {step === 1 && (
          <div>
            <h2
              className="mb-1 text-white"
              style={{ fontFamily: 'var(--font-bebas)', fontSize: '2.4rem', letterSpacing: '0.04em', lineHeight: 1 }}
            >
              מה המטרה שלך?
            </h2>
            <p className="text-sm mb-7" style={{ color: 'rgba(255,255,255,0.4)' }}>
              בחר את המטרה העיקרית שתוביל את תוכנית האימון שלך
            </p>
            <div className="grid grid-cols-2 gap-3">
              {GOALS.map((g) => (
                <SelectionCard
                  key={g.id}
                  active={goal === g.id}
                  emoji={g.emoji}
                  title={g.title}
                  desc={g.desc}
                  onClick={() => setGoal(g.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Fitness Level ── */}
        {step === 2 && (
          <div>
            <h2
              className="mb-1 text-white"
              style={{ fontFamily: 'var(--font-bebas)', fontSize: '2.4rem', letterSpacing: '0.04em', lineHeight: 1 }}
            >
              מה רמת הכושר שלך?
            </h2>
            <p className="text-sm mb-7" style={{ color: 'rgba(255,255,255,0.4)' }}>
              נתאים את עצימות התוכנית לרמה שלך
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              {FITNESS_LEVELS.map((l) => (
                <div key={l.id} className="flex-1">
                  <SelectionCard
                    active={fitnessLevel === l.id}
                    emoji={l.emoji}
                    title={l.title}
                    desc={l.desc}
                    onClick={() => setFitnessLevel(l.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 3: Days + Limitations ── */}
        {step === 3 && (
          <div>
            <h2
              className="mb-1 text-white"
              style={{ fontFamily: 'var(--font-bebas)', fontSize: '2.4rem', letterSpacing: '0.04em', lineHeight: 1 }}
            >
              ספר לנו עוד
            </h2>
            <p className="text-sm mb-7" style={{ color: 'rgba(255,255,255,0.4)' }}>
              נשתמש בפרטים אלה כדי לבנות תוכנית מדויקת עבורך
            </p>

            {/* Available Days */}
            <div className="mb-7">
              <label
                className="block text-xs font-medium mb-3 tracking-wider"
                style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
              >
                באיזה ימים אתה יכול להתאמן?
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_HE.map((day, idx) => {
                  const active = availableDays.includes(idx)
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-150"
                      style={{
                        background: active ? 'rgba(0,201,255,0.1)' : 'rgba(255,255,255,0.04)',
                        border: active
                          ? '1.5px solid rgba(0,201,255,0.5)'
                          : '1.5px solid rgba(255,255,255,0.07)',
                        color: active ? '#00c9ff' : 'rgba(255,255,255,0.5)',
                        fontFamily: 'var(--font-rubik)',
                        cursor: 'pointer',
                      }}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
              {availableDays.length > 0 && (
                <p className="mt-2 text-xs" style={{ color: 'rgba(0,201,255,0.6)' }}>
                  {availableDays.length} ימי אימון נבחרו
                </p>
              )}
            </div>

            {/* Limitations */}
            <div>
              <label
                className="block text-xs font-medium mb-2 tracking-wider"
                style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
              >
                פציעות או מגבלות גופניות (אופציונלי)
              </label>
              <textarea
                value={limitations}
                onChange={(e) => setLimitations(e.target.value)}
                placeholder="למשל: כאב בגב תחתון, בעיית ברך..."
                rows={3}
                className="auth-input resize-none"
                style={{ lineHeight: 1.6 }}
              />
            </div>
          </div>
        )}

        {/* ── Step 4: Generate Plan ── */}
        {step === 4 && (
          <div>
            {!loading && !plan && (
              <div className="text-center py-4">
                <div className="text-6xl mb-5">🤖</div>
                <h2
                  className="mb-3 text-white"
                  style={{ fontFamily: 'var(--font-bebas)', fontSize: '2.4rem', letterSpacing: '0.04em', lineHeight: 1 }}
                >
                  הכל מוכן!
                </h2>
                <p className="text-sm mb-8" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  סיכום הפרופיל שלך:
                </p>

                {/* Summary */}
                <div
                  className="rounded-2xl p-5 mb-8 text-right"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  {[
                    { label: 'מטרה', value: GOAL_LABELS[goal] },
                    { label: 'רמת כושר', value: LEVEL_LABELS[fitnessLevel] },
                    { label: 'ימי אימון', value: `${availableDays.length} ימים בשבוע` },
                    ...(limitations ? [{ label: 'מגבלות', value: limitations }] : []),
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-start py-2.5" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-rubik)' }}>
                        {label}
                      </span>
                      <span className="text-sm font-semibold" style={{ color: '#e2e8f0', fontFamily: 'var(--font-rubik)' }}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                {error && (
                  <div
                    className="rounded-xl p-3.5 mb-5 text-sm"
                    style={{
                      background: 'rgba(255,71,87,0.08)',
                      border: '1px solid rgba(255,71,87,0.25)',
                      color: '#ff8a95',
                    }}
                  >
                    {error}
                  </div>
                )}

                <button
                  onClick={generatePlan}
                  className="w-full py-4 rounded-2xl font-bold text-base transition-all duration-200"
                  style={{
                    background: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
                    color: '#fff',
                    fontFamily: 'var(--font-rubik)',
                    letterSpacing: '0.03em',
                    boxShadow: '0 0 32px rgba(0,201,255,0.25)',
                    cursor: 'pointer',
                  }}
                >
                  🤖 צור תוכנית אימון בשבילי!
                </button>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="text-center py-10 auth-fade-in">
                <div className="relative w-20 h-20 mx-auto mb-8">
                  <div
                    className="absolute inset-0 rounded-full animate-spin"
                    style={{
                      background: 'conic-gradient(#00c9ff, #3b82f6, transparent)',
                      mask: 'radial-gradient(farthest-side, transparent 65%, black 65%)',
                      WebkitMask: 'radial-gradient(farthest-side, transparent 65%, black 65%)',
                    }}
                  />
                  <div
                    className="absolute inset-3 rounded-full flex items-center justify-center text-2xl"
                    style={{ background: '#0c1018' }}
                  >
                    🤖
                  </div>
                </div>
                <h3
                  className="text-white mb-2"
                  style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.8rem', letterSpacing: '0.04em' }}
                >
                  יוצר את התוכנית שלך
                </h3>
                <p
                  className="text-sm transition-all duration-500"
                  style={{ color: 'rgba(0,201,255,0.7)', fontFamily: 'var(--font-rubik)' }}
                >
                  {LOADING_MSGS[loadingMsgIdx]}
                </p>
              </div>
            )}

            {/* Plan Preview */}
            {plan && !loading && (
              <div className="auth-fade-in">
                <div className="text-center mb-8">
                  <div className="text-5xl mb-3">🎉</div>
                  <h2
                    className="text-white mb-2"
                    style={{ fontFamily: 'var(--font-bebas)', fontSize: '2rem', letterSpacing: '0.04em' }}
                  >
                    {plan.name}
                  </h2>
                  <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {plan.description}
                  </p>
                </div>

                <div className="space-y-2.5 mb-8">
                  {plan.days.map((day) => {
                    const cardContent = (
                      <div
                        className="flex items-center justify-between p-4 rounded-xl"
                        style={{
                          background: day.is_rest_day ? 'rgba(255,255,255,0.02)' : 'rgba(0,201,255,0.05)',
                          border: day.is_rest_day ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,201,255,0.15)',
                          cursor: !day.is_rest_day && day.id ? 'pointer' : 'default',
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{day.is_rest_day ? '😴' : '💪'}</span>
                          <div className="text-right">
                            <div className="text-sm font-semibold" style={{ color: day.is_rest_day ? 'rgba(255,255,255,0.4)' : '#e2e8f0', fontFamily: 'var(--font-rubik)' }}>
                              {day.day_name}
                            </div>
                            {!day.is_rest_day && day.exercises.length > 0 && (
                              <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                                {day.exercises.length} תרגילים
                              </div>
                            )}
                          </div>
                        </div>
                        {!day.is_rest_day && (
                          <div className="text-xs px-2.5 py-1 rounded-lg flex items-center gap-1" style={{ background: 'rgba(0,201,255,0.1)', color: '#00c9ff' }}>
                            אימון {day.id ? '←' : ''}
                          </div>
                        )}
                      </div>
                    )

                    return !day.is_rest_day && day.id ? (
                      <Link key={day.order_index} href={`/dashboard/workout/${day.id}`} style={{ textDecoration: 'none' }}>
                        {cardContent}
                      </Link>
                    ) : (
                      <div key={day.order_index}>{cardContent}</div>
                    )
                  })}
                </div>

                <p
                  style={{
                    fontFamily: 'var(--font-rubik)',
                    fontSize: '0.8rem',
                    color: 'rgba(255,255,255,0.35)',
                    textAlign: 'center',
                    marginTop: 8,
                  }}
                >
                  לחץ על יום אימון כדי לראות את התרגילים 👆
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      {step < 4 && (
        <div className="w-full max-w-xl flex justify-between mt-8 gap-3">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="px-6 py-3 rounded-xl text-sm font-medium transition-all"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: step === 1 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.6)',
              fontFamily: 'var(--font-rubik)',
              cursor: step === 1 ? 'default' : 'pointer',
            }}
          >
            ← חזרה
          </button>
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(4, s + 1))}
            disabled={!canProceed}
            className="flex-1 py-3 rounded-xl text-sm font-semibold transition-all duration-200"
            style={{
              background: canProceed
                ? 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)'
                : 'rgba(255,255,255,0.06)',
              color: canProceed ? '#fff' : 'rgba(255,255,255,0.3)',
              fontFamily: 'var(--font-rubik)',
              cursor: canProceed ? 'pointer' : 'default',
              letterSpacing: '0.02em',
            }}
          >
            הבא →
          </button>
        </div>
      )}
    </div>
  )
}
