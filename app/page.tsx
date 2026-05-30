import { Bebas_Neue, Rubik } from 'next/font/google'

const bebas = Bebas_Neue({ subsets: ['latin'], weight: '400', variable: '--font-bebas' })
const rubik = Rubik({
  subsets: ['latin', 'hebrew'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-rubik',
})

const FEATURES = [
  {
    icon: '🤖',
    title: 'תוכניות AI',
    desc: 'תוכנית אימון מותאמת אישית תוך שניות על בסיס המטרות שלך, רמת הכושר, והזמן הפנוי',
  },
  {
    icon: '💬',
    title: 'מאמן וירטואלי',
    desc: 'שאל שאלות ב-AI Coach בכל שעה — כמו מאמן אישי בכיס שלך, תמיד זמין',
  },
  {
    icon: '📊',
    title: 'מעקב חכם',
    desc: 'עקוב אחרי כל אימון ורגיש את ההתקדמות שלך מידי שבוע עם סטטיסטיקות מפורטות',
  },
]

const STATS = [
  { value: '30+', label: 'לקוחות פעילים' },
  { value: '97%', label: 'שביעות רצון' },
  { value: '24/7', label: 'מאמן AI זמין' },
  { value: '5★', label: 'דירוג ממוצע' },
]

export default function HomePage() {
  return (
    <div
      className={`${bebas.variable} ${rubik.variable}`}
      dir="rtl"
      style={{ fontFamily: 'var(--font-rubik), sans-serif', background: '#060912', color: '#e2e8f0', overflowX: 'hidden' }}
    >
      <style>{`
        @keyframes orbFloat {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -40px) scale(1.05); }
          66% { transform: translate(-20px, 20px) scale(0.97); }
        }
        @keyframes landingFadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .land-0 { animation: landingFadeUp 0.7s 0.0s ease both; }
        .land-1 { animation: landingFadeUp 0.7s 0.12s ease both; }
        .land-2 { animation: landingFadeUp 0.7s 0.22s ease both; }
        .land-3 { animation: landingFadeUp 0.7s 0.34s ease both; }
        .land-4 { animation: landingFadeUp 0.7s 0.46s ease both; }
        .feat-card:hover { transform: translateY(-4px); border-color: rgba(0,201,255,0.3) !important; }
        .cta-primary:hover { box-shadow: 0 0 40px rgba(0,201,255,0.4) !important; opacity: 0.92; }
        .cta-secondary:hover { background: rgba(255,255,255,0.07) !important; }
      `}</style>

      {/* ──────────────── NAV ──────────────── */}
      <nav
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 24px',
          background: 'rgba(6,9,18,0.85)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36, height: 36, borderRadius: 11,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-bebas)', color: '#000', fontSize: '1.1rem', fontWeight: 700,
            }}
          >C</div>
          <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.4rem', letterSpacing: '0.15em', color: '#fff' }}>
            COACHAI
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <a
            href="/login"
            className="cta-secondary"
            style={{
              padding: '8px 18px', borderRadius: 10,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.7)',
              textDecoration: 'none',
              fontFamily: 'var(--font-rubik)', fontSize: '0.875rem', fontWeight: 500,
              transition: 'background 0.2s',
            }}
          >
            כניסה
          </a>
          <a
            href="/signup"
            className="cta-primary"
            style={{
              padding: '8px 18px', borderRadius: 10,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              color: '#fff', textDecoration: 'none',
              fontFamily: 'var(--font-rubik)', fontSize: '0.875rem', fontWeight: 600,
              boxShadow: '0 0 20px rgba(0,201,255,0.25)',
              transition: 'box-shadow 0.2s, opacity 0.2s',
            }}
          >
            התחל בחינם
          </a>
        </div>
      </nav>

      {/* ──────────────── HERO ──────────────── */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '120px 20px 80px',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Background orbs */}
        <div style={{
          position: 'absolute', top: '12%', right: '8%',
          width: 480, height: 480, borderRadius: '50%',
          background: 'rgba(0,201,255,0.12)', filter: 'blur(80px)',
          animation: 'orbFloat 12s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '18%', left: '6%',
          width: 400, height: 400, borderRadius: '50%',
          background: 'rgba(59,130,246,0.1)', filter: 'blur(70px)',
          animation: 'orbFloat 16s ease-in-out infinite',
          animationDelay: '-5s',
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 600, height: 300, borderRadius: '50%',
          background: 'rgba(139,92,246,0.06)', filter: 'blur(90px)',
          animation: 'orbFloat 20s ease-in-out infinite',
          animationDelay: '-9s',
        }} />

        {/* Dot-grid overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none',
        }} />

        {/* Badge */}
        <div
          className="land-0"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 99, marginBottom: 24,
            background: 'rgba(0,201,255,0.08)',
            border: '1px solid rgba(0,201,255,0.25)',
          }}
        >
          <span style={{ fontSize: '0.7rem' }}>✨</span>
          <span style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: '#00c9ff', fontWeight: 500, letterSpacing: '0.04em' }}>
            המאמן החכם ביותר בישראל
          </span>
        </div>

        {/* Headline */}
        <h1
          className="land-1"
          style={{
            fontFamily: 'var(--font-bebas)',
            fontSize: 'clamp(3.2rem, 12vw, 8rem)',
            lineHeight: 0.92,
            letterSpacing: '0.02em',
            color: '#fff',
            marginBottom: 20,
            maxWidth: 780,
          }}
        >
          תוכנית האימון
          <br />
          <span style={{ WebkitTextStroke: '2px #00c9ff', color: 'transparent' }}>
            שמשנה כל דבר
          </span>
        </h1>

        {/* Sub-headline */}
        <p
          className="land-2"
          style={{
            fontFamily: 'var(--font-rubik)',
            fontSize: 'clamp(1rem, 2.5vw, 1.2rem)',
            color: 'rgba(255,255,255,0.55)',
            lineHeight: 1.7,
            maxWidth: 520,
            marginBottom: 36,
          }}
        >
          AI שיוצר תוכנית אישית, מאמן וירטואלי, מעקב חכם —
          <br />
          הכל בשביל להגיע לתוצאות שתמיד חלמת עליהן
        </p>

        {/* CTA Buttons */}
        <div className="land-3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 60 }}>
          <a
            href="/signup"
            className="cta-primary"
            style={{
              padding: '15px 32px', borderRadius: 14,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              color: '#fff', textDecoration: 'none',
              fontFamily: 'var(--font-rubik)', fontSize: '1rem', fontWeight: 700,
              letterSpacing: '0.02em',
              boxShadow: '0 0 32px rgba(0,201,255,0.3)',
              transition: 'box-shadow 0.2s, opacity 0.2s',
            }}
          >
            התחל בחינם ←
          </a>
          <a
            href="/login"
            className="cta-secondary"
            style={{
              padding: '15px 28px', borderRadius: 14,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: 'rgba(255,255,255,0.7)', textDecoration: 'none',
              fontFamily: 'var(--font-rubik)', fontSize: '1rem', fontWeight: 500,
              transition: 'background 0.2s',
            }}
          >
            כניסה לחשבון
          </a>
        </div>

        {/* Stats strip */}
        <div
          className="land-4"
          style={{
            display: 'flex', flexWrap: 'wrap', gap: 0,
            borderRadius: 18,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(10px)',
            overflow: 'hidden',
          }}
        >
          {STATS.map((s, i) => (
            <div
              key={s.label}
              style={{
                padding: '18px 28px',
                borderLeft: i > 0 ? '1px solid rgba(255,255,255,0.07)' : 'none',
                textAlign: 'center',
                minWidth: 110,
              }}
            >
              <div style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.9rem', color: '#00c9ff', lineHeight: 1, letterSpacing: '0.02em' }}>
                {s.value}
              </div>
              <div style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ──────────────── FEATURES ──────────────── */}
      <section
        style={{
          padding: '80px 20px',
          background: 'linear-gradient(180deg, #060912 0%, #0a0f1c 100%)',
        }}
      >
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 52 }}>
            <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: 'rgba(0,201,255,0.7)', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 12 }}>
              מה תקבל
            </p>
            <h2
              style={{
                fontFamily: 'var(--font-bebas)',
                fontSize: 'clamp(2.4rem, 6vw, 4rem)',
                color: '#fff',
                letterSpacing: '0.04em',
                lineHeight: 1,
              }}
            >
              הכלים שישנו את האימונים שלך
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: 16,
            }}
          >
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className="feat-card"
                style={{
                  padding: '28px 24px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  transition: 'transform 0.25s ease, border-color 0.25s ease',
                  animationDelay: `${i * 0.1}s`,
                }}
              >
                <div style={{ fontSize: '2.4rem', marginBottom: 16 }}>{f.icon}</div>
                <h3
                  style={{
                    fontFamily: 'var(--font-bebas)',
                    fontSize: '1.6rem',
                    color: '#fff',
                    letterSpacing: '0.06em',
                    marginBottom: 10,
                    lineHeight: 1,
                  }}
                >
                  {f.title}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--font-rubik)',
                    fontSize: '0.9rem',
                    color: 'rgba(255,255,255,0.45)',
                    lineHeight: 1.7,
                  }}
                >
                  {f.desc}
                </p>
                {/* Accent line */}
                <div
                  style={{
                    height: 2, width: 36, borderRadius: 99, marginTop: 20,
                    background: 'linear-gradient(90deg, #00c9ff, #3b82f6)',
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ──────────────── FINAL CTA ──────────────── */}
      <section
        style={{
          position: 'relative',
          padding: '100px 20px',
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          width: 600, height: 400, borderRadius: '50%',
          background: 'rgba(0,201,255,0.07)', filter: 'blur(80px)',
          pointerEvents: 'none',
        }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 600, margin: '0 auto' }}>
          <p
            style={{
              fontFamily: 'var(--font-rubik)', fontSize: '0.8rem',
              color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em',
              textTransform: 'uppercase', marginBottom: 16,
            }}
          >
            הצטרף עוד היום
          </p>
          <h2
            style={{
              fontFamily: 'var(--font-bebas)',
              fontSize: 'clamp(2.2rem, 6vw, 3.8rem)',
              color: '#fff',
              letterSpacing: '0.04em',
              lineHeight: 1.05,
              marginBottom: 20,
            }}
          >
            הצטרף ל-30+ לקוחות
            <br />
            <span style={{ color: '#00c9ff' }}>שכבר משנים את חייהם</span>
          </h2>
          <p
            style={{
              fontFamily: 'var(--font-rubik)', fontSize: '1rem',
              color: 'rgba(255,255,255,0.45)', marginBottom: 36, lineHeight: 1.6,
            }}
          >
            תוכנית אימון אישית מבוססת AI — בחינם, תוך דקות
          </p>
          <a
            href="/signup"
            className="cta-primary"
            style={{
              display: 'inline-block',
              padding: '17px 40px', borderRadius: 16,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              color: '#fff', textDecoration: 'none',
              fontFamily: 'var(--font-rubik)', fontSize: '1.05rem', fontWeight: 700,
              letterSpacing: '0.03em',
              boxShadow: '0 0 40px rgba(0,201,255,0.3)',
              transition: 'box-shadow 0.2s, opacity 0.2s',
            }}
          >
            צור תוכנית אימון בחינם 🚀
          </a>
          <p
            style={{
              fontFamily: 'var(--font-rubik)', fontSize: '0.75rem',
              color: 'rgba(255,255,255,0.25)', marginTop: 14,
            }}
          >
            לא נדרש כרטיס אשראי · תוכנית אישית תוך דקות
          </p>
        </div>
      </section>

      {/* ──────────────── FOOTER ──────────────── */}
      <footer
        style={{
          padding: '24px 20px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 28, height: 28, borderRadius: 8,
              background: 'linear-gradient(135deg, #00c9ff, #3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-bebas)', color: '#000', fontSize: '0.85rem', fontWeight: 700,
            }}
          >C</div>
          <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1rem', letterSpacing: '0.12em', color: 'rgba(255,255,255,0.7)' }}>
            COACHAI
          </span>
        </div>
        <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)' }}>
          © 2025 CoachAI | עוצב עם ❤️ על ידי איתי אביבי
        </p>
      </footer>
    </div>
  )
}
