'use client'

import { useActionState, useState } from 'react'
import { loginAction } from '../actions'

export default function LoginPage() {
  const [state, action, isPending] = useActionState(loginAction, null)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div dir="rtl" className="auth-fade-in">
      {/* Header */}
      <div className="mb-8">
        <p
          className="text-sm mb-1.5"
          style={{ color: 'rgba(0,201,255,0.7)', fontFamily: 'var(--font-rubik)' }}
        >
          ברוך הבא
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
          התחברות
        </h2>
        <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
          אין לך חשבון?{' '}
          <a
            href="/signup"
            className="transition-colors"
            style={{ color: '#00c9ff', textDecoration: 'none' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#7dd3fc')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#00c9ff')}
          >
            הירשם עכשיו
          </a>
        </p>
      </div>

      {/* Error */}
      {state?.error && (
        <div
          className="rounded-xl p-3.5 mb-6 text-sm auth-fade-in"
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
        {/* Email */}
        <div className="auth-fade-in-1">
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
            placeholder="itai@example.com"
            required
            className="auth-input"
            dir="ltr"
          />
        </div>

        {/* Password */}
        <div className="auth-fade-in-2">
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
              autoComplete="current-password"
              placeholder="לפחות 6 תווים"
              required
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

        {/* Submit */}
        <div className="auth-fade-in-3 pt-2">
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 relative overflow-hidden"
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
                <span
                  className="inline-block w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin"
                  style={{ borderTopColor: '#fff' }}
                />
                מתחבר...
              </span>
            ) : (
              'כניסה לחשבון'
            )}
          </button>
        </div>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-4 my-7 auth-fade-in-4">
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
          או
        </span>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Features teaser */}
      <div className="space-y-3 auth-fade-in-5">
        {[
          { icon: '🤖', text: 'תוכניות אימון מותאמות AI' },
          { icon: '💬', text: 'מאמן וירטואלי זמין 24/7' },
          { icon: '📊', text: 'מעקב התקדמות חכם' },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-3">
            <span className="text-base">{icon}</span>
            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.35)', fontFamily: 'var(--font-rubik)' }}>
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
