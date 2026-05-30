'use client'

import { useActionState, useState } from 'react'
import { signupAction } from '../actions'

const ROLES = [
  {
    id: 'client',
    emoji: '🏋️',
    title: 'לקוח',
    desc: 'אני רוצה תוכנית אימון אישית',
  },
  {
    id: 'trainer',
    emoji: '👨‍💼',
    title: 'מאמן',
    desc: 'אני מאמן כושר מקצועי',
  },
]

export default function SignupPage() {
  const [state, action, isPending] = useActionState(signupAction, null)
  const [role, setRole] = useState<'client' | 'trainer'>('client')
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div dir="rtl" className="auth-fade-in">
      {/* Header */}
      <div className="mb-7">
        <p
          className="text-sm mb-1.5"
          style={{ color: 'rgba(0,201,255,0.7)', fontFamily: 'var(--font-rubik)' }}
        >
          ברוך הבא ל-CoachAI
        </p>
        <h2
          className="text-white mb-2"
          style={{
            fontFamily: 'var(--font-bebas)',
            fontSize: '2.6rem',
            letterSpacing: '0.04em',
            lineHeight: 1,
          }}
        >
          הרשמה
        </h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
          כבר יש לך חשבון?{' '}
          <a
            href="/login"
            className="transition-colors"
            style={{ color: '#00c9ff', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#7dd3fc')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#00c9ff')}
          >
            התחבר
          </a>
        </p>
      </div>

      {/* Error */}
      {state?.error && (
        <div
          className="rounded-xl p-3.5 mb-5 text-sm auth-fade-in"
          style={{
            background: 'rgba(255,71,87,0.08)',
            border: '1px solid rgba(255,71,87,0.25)',
            color: '#ff8a95',
            fontFamily: 'var(--font-rubik)',
          }}
        >
          {state.error}
        </div>
      )}

      <form action={action} className="space-y-5">
        {/* Hidden role field */}
        <input type="hidden" name="role" value={role} />

        {/* Role Selection */}
        <div className="auth-fade-in-1">
          <label
            className="block text-xs font-medium mb-2.5 tracking-wider"
            style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
          >
            אני מצטרף כ...
          </label>
          <div className="grid grid-cols-2 gap-3">
            {ROLES.map((r) => {
              const active = role === r.id
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id as 'client' | 'trainer')}
                  className="relative p-4 rounded-xl text-right transition-all duration-200"
                  style={{
                    background: active
                      ? 'rgba(0,201,255,0.07)'
                      : 'rgba(255,255,255,0.03)',
                    border: active
                      ? '1.5px solid rgba(0,201,255,0.5)'
                      : '1.5px solid rgba(255,255,255,0.07)',
                    boxShadow: active
                      ? '0 0 20px rgba(0,201,255,0.08), inset 0 0 20px rgba(0,201,255,0.04)'
                      : 'none',
                  }}
                >
                  {active && (
                    <div
                      className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full"
                      style={{ background: '#00c9ff' }}
                    />
                  )}
                  <div className="text-2xl mb-1.5">{r.emoji}</div>
                  <div
                    className="text-sm font-semibold mb-0.5"
                    style={{
                      color: active ? '#00c9ff' : '#e2e8f0',
                      fontFamily: 'var(--font-rubik)',
                    }}
                  >
                    {r.title}
                  </div>
                  <div
                    className="text-xs leading-tight"
                    style={{
                      color: 'rgba(255,255,255,0.35)',
                      fontFamily: 'var(--font-rubik)',
                    }}
                  >
                    {r.desc}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Full Name */}
        <div className="auth-fade-in-2">
          <label
            className="block text-xs font-medium mb-2 tracking-wider"
            style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
          >
            שם מלא
          </label>
          <input
            name="full_name"
            type="text"
            autoComplete="name"
            placeholder="ישראל ישראלי"
            required
            className="auth-input"
          />
        </div>

        {/* Email */}
        <div className="auth-fade-in-3">
          <label
            className="block text-xs font-medium mb-2 tracking-wider"
            style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
          >
            כתובת אימייל
          </label>
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            className="auth-input"
            dir="ltr"
          />
        </div>

        {/* Password */}
        <div className="auth-fade-in-4">
          <label
            className="block text-xs font-medium mb-2 tracking-wider"
            style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
          >
            סיסמה
          </label>
          <div className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="לפחות 6 תווים"
              required
              minLength={6}
              className="auth-input"
              style={{ paddingLeft: '3rem' }}
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 -translate-y-1/2 left-3 text-xs transition-colors select-none"
              style={{ color: 'rgba(255,255,255,0.3)' }}
              tabIndex={-1}
            >
              {showPassword ? '🙈' : '👁'}
            </button>
          </div>
        </div>

        {/* Trainer code (conditionally shown) */}
        {role === 'trainer' && (
          <div className="auth-fade-in">
            <label
              className="block text-xs font-medium mb-2 tracking-wider"
              style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
            >
              קוד מאמן
            </label>
            <input
              name="trainer_code"
              type="text"
              placeholder="קיבלת את הקוד מאיתי"
              className="auth-input"
              dir="ltr"
              style={{ letterSpacing: '0.1em' }}
            />
            <p
              className="mt-1.5 text-xs"
              style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-rubik)' }}
            >
              הקוד ניתן ע"י איתי אביבי בלבד
            </p>
          </div>
        )}

        {/* Submit */}
        <div className="auth-fade-in-5 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200"
            style={{
              background: isPending
                ? 'rgba(0,201,255,0.4)'
                : 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
              color: '#fff',
              fontFamily: 'var(--font-rubik)',
              cursor: isPending ? 'wait' : 'pointer',
              letterSpacing: '0.03em',
            }}
          >
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 rounded-full border-2 border-white/30 animate-spin" />
                יוצר חשבון...
              </span>
            ) : (
              'יצירת חשבון'
            )}
          </button>
        </div>
      </form>

      {/* Terms */}
      <p
        className="mt-5 text-xs text-center leading-relaxed auth-fade-in-5"
        style={{ color: 'rgba(255,255,255,0.25)', fontFamily: 'var(--font-rubik)' }}
      >
        בהרשמה אתה מסכים לתנאי השימוש ולמדיניות הפרטיות של CoachAI
      </p>
    </div>
  )
}
