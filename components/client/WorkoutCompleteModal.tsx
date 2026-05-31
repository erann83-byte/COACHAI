'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const RATINGS = [
  { value: 1, emoji: '😴', label: 'קל מאוד' },
  { value: 2, emoji: '🙂', label: 'קל' },
  { value: 3, emoji: '💪', label: 'בינוני' },
  { value: 4, emoji: '🔥', label: 'קשה' },
  { value: 5, emoji: '⚡', label: 'מאוד קשה' },
]

export default function WorkoutCompleteModal({
  workoutDayId,
  isCompletedToday,
  onComplete,
}: {
  workoutDayId: string
  isCompletedToday: boolean
  onComplete?: () => void
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [rating, setRating] = useState(0)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const barBase: React.CSSProperties = {
    position: 'fixed',
    bottom: 0,
    right: 0,
    left: 0,
    zIndex: 40,
    padding: '12px 16px',
    background: 'rgba(12,16,24,0.97)',
    backdropFilter: 'blur(12px)',
  }

  if (isCompletedToday) {
    return (
      <div
        dir="rtl"
        style={{ ...barBase, borderTop: '1px solid rgba(34,197,94,0.2)' }}
      >
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '12px 20px',
              borderRadius: 14,
              background: 'rgba(34,197,94,0.08)',
              border: '1px solid rgba(34,197,94,0.2)',
            }}
          >
            <span style={{ fontSize: '1.2rem' }}>✅</span>
            <span
              style={{
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.9rem',
                color: 'rgba(34,197,94,0.9)',
                fontWeight: 600,
              }}
            >
              האימון הושלם היום! כל הכבוד! 🎉
            </span>
          </div>
        </div>
      </div>
    )
  }

  async function handleSubmit() {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      const user = session?.user
      if (!user) return

      const { data: clientRecord } = await supabase
        .from('clients')
        .select('id')
        .eq('user_id', user.id)
        .single()
      if (!clientRecord) return

      await supabase.from('workout_logs').insert({
        client_id: clientRecord.id,
        workout_day_id: workoutDayId,
        difficulty_rating: rating || null,
        notes: notes || null,
      })

      setOpen(false)
      onComplete?.()
      router.push('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Sticky CTA bar */}
      <div
        dir="rtl"
        style={{ ...barBase, borderTop: '1px solid rgba(255,255,255,0.06)' }}
      >
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <button
            onClick={() => setOpen(true)}
            style={{
              width: '100%',
              padding: '14px 20px',
              borderRadius: 14,
              fontWeight: 700,
              fontSize: '0.95rem',
              fontFamily: 'var(--font-rubik)',
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 0 28px rgba(0,201,255,0.25)',
              letterSpacing: '0.02em',
            }}
          >
            סיימתי את האימון! 💪
          </button>
        </div>
      </div>

      {/* Modal backdrop */}
      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: 'rgba(0,0,0,0.72)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            dir="rtl"
            style={{
              width: '100%',
              maxWidth: 640,
              background: '#111827',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '20px 20px 0 0',
              padding: '20px 20px 40px',
              animation: 'completeModalUp 0.28s cubic-bezier(0.34,1.56,0.64,1) both',
            }}
          >
            {/* Drag handle */}
            <div
              style={{
                width: 38,
                height: 4,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.12)',
                margin: '0 auto 20px',
              }}
            />

            <h3
              style={{
                fontFamily: 'var(--font-bebas)',
                fontSize: '1.9rem',
                color: '#fff',
                letterSpacing: '0.04em',
                textAlign: 'center',
                marginBottom: 4,
              }}
            >
              איך היה האימון?
            </h3>
            <p
              style={{
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.8rem',
                color: 'rgba(255,255,255,0.35)',
                textAlign: 'center',
                marginBottom: 24,
              }}
            >
              המאמן שלך יראה את הפרטים האלה
            </p>

            {/* Rating row */}
            <div
              className="flex justify-center gap-2 mb-6"
              style={{ flexWrap: 'wrap' }}
            >
              {RATINGS.map((r) => {
                const active = rating === r.value
                return (
                  <button
                    key={r.value}
                    onClick={() => setRating(r.value)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      padding: '10px 12px',
                      borderRadius: 12,
                      cursor: 'pointer',
                      border: active
                        ? '1.5px solid rgba(0,201,255,0.55)'
                        : '1.5px solid rgba(255,255,255,0.07)',
                      background: active
                        ? 'rgba(0,201,255,0.08)'
                        : 'rgba(255,255,255,0.03)',
                      transition: 'all 0.15s ease',
                      minWidth: 58,
                    }}
                  >
                    <span style={{ fontSize: '1.7rem' }}>{r.emoji}</span>
                    <span
                      style={{
                        fontFamily: 'var(--font-rubik)',
                        fontSize: '0.6rem',
                        color: active ? '#00c9ff' : 'rgba(255,255,255,0.3)',
                        textAlign: 'center',
                      }}
                    >
                      {r.label}
                    </span>
                  </button>
                )
              })}
            </div>

            {/* Notes */}
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="הערות למאמן... (למשל: הרגשתי חזק היום, כאב קל בכתף)"
              rows={3}
              className="auth-input resize-none"
              style={{ marginBottom: 16, lineHeight: 1.6 }}
              dir="rtl"
            />

            {/* Save */}
            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: '100%',
                padding: '13px 20px',
                borderRadius: 14,
                fontWeight: 700,
                fontSize: '0.95rem',
                fontFamily: 'var(--font-rubik)',
                background: loading
                  ? 'rgba(0,201,255,0.35)'
                  : 'linear-gradient(135deg, #00c9ff, #3b82f6)',
                color: '#fff',
                border: 'none',
                cursor: loading ? 'wait' : 'pointer',
                letterSpacing: '0.02em',
              }}
            >
              {loading ? 'שומר...' : '✓ שמור אימון'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes completeModalUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </>
  )
}
