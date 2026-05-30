import { Bebas_Neue, Rubik } from 'next/font/google'

const bebas = Bebas_Neue({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-bebas',
})

const rubik = Rubik({
  subsets: ['latin', 'hebrew'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-rubik',
})

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${bebas.variable} ${rubik.variable} min-h-screen flex`}
      style={{ fontFamily: 'var(--font-rubik), sans-serif', background: '#060912' }}
    >
      {/* ── Hero Panel (desktop only) ── */}
      <div
        className="hidden lg:flex lg:w-[46%] relative flex-col overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse at 25% 15%, rgba(0,201,255,0.18) 0%, transparent 55%),' +
            'radial-gradient(ellipse at 75% 85%, rgba(59,130,246,0.2) 0%, transparent 55%),' +
            'radial-gradient(ellipse at 80% 20%, rgba(139,92,246,0.1) 0%, transparent 40%),' +
            '#060912',
        }}
      >
        {/* Dot-grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'radial-gradient(circle, #fff 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Floating decorative orbs */}
        <div
          className="absolute top-[18%] right-[12%] w-56 h-56 rounded-full hero-pulse"
          style={{ background: 'rgba(0,201,255,0.12)', filter: 'blur(40px)' }}
        />
        <div
          className="absolute bottom-[20%] left-[8%] w-72 h-72 rounded-full hero-pulse"
          style={{
            background: 'rgba(59,130,246,0.1)',
            filter: 'blur(50px)',
            animationDelay: '2s',
          }}
        />

        {/* Floating geometric shapes */}
        <div
          className="absolute top-[38%] right-[18%] w-16 h-16 rounded-xl border hero-float opacity-30"
          style={{ borderColor: 'rgba(0,201,255,0.4)' }}
        />
        <div
          className="absolute top-[55%] left-[15%] w-8 h-8 rounded-lg border hero-float opacity-20"
          style={{ borderColor: 'rgba(139,92,246,0.5)', animationDelay: '3s' }}
        />
        <div
          className="absolute top-[25%] left-[22%] w-5 h-5 rounded-full hero-float"
          style={{ background: 'rgba(0,201,255,0.5)', animationDelay: '1.5s' }}
        />

        {/* Content */}
        <div className="relative z-10 flex flex-col h-full px-14 py-12">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-black font-black text-xl shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #00c9ff 0%, #3b82f6 100%)',
                fontFamily: 'var(--font-bebas)',
              }}
            >
              C
            </div>
            <span
              className="text-2xl tracking-[0.15em] text-white/90"
              style={{ fontFamily: 'var(--font-bebas)' }}
            >
              COACHAI
            </span>
          </div>

          {/* Big headline */}
          <div className="mt-auto mb-10">
            <p
              className="text-sm tracking-[0.2em] uppercase mb-4"
              style={{ color: 'rgba(0,201,255,0.7)', fontFamily: 'var(--font-rubik)' }}
            >
              פלטפורמת הכושר החכמה
            </p>
            <h1
              className="leading-[0.9] mb-6"
              style={{
                fontFamily: 'var(--font-bebas)',
                fontSize: 'clamp(4.5rem, 8vw, 7.5rem)',
                color: '#fff',
                letterSpacing: '0.02em',
              }}
            >
              TRAIN
              <br />
              <span
                style={{
                  WebkitTextStroke: '2px #00c9ff',
                  color: 'transparent',
                }}
              >
                SMARTER
              </span>
            </h1>
            <p
              className="text-base leading-relaxed max-w-[22rem]"
              style={{
                color: 'rgba(255,255,255,0.5)',
                fontFamily: 'var(--font-rubik)',
              }}
              dir="rtl"
            >
              תוכניות אימון מותאמות AI, מאמן וירטואלי 24/7,
              ומעקב התקדמות חכם — הכל במקום אחד.
            </p>
          </div>

          {/* Stats row */}
          <div className="flex gap-8 mb-10" dir="rtl">
            {[
              { value: '30+', label: 'לקוחות פעילים' },
              { value: '97%', label: 'שביעות רצון' },
              { value: '24/7', label: 'זמינות AI' },
            ].map((stat) => (
              <div key={stat.value} className="flex flex-col">
                <span
                  className="text-4xl leading-none"
                  style={{ fontFamily: 'var(--font-bebas)', color: '#00c9ff' }}
                >
                  {stat.value}
                </span>
                <span
                  className="text-xs mt-1.5"
                  style={{
                    color: 'rgba(255,255,255,0.4)',
                    fontFamily: 'var(--font-rubik)',
                  }}
                >
                  {stat.label}
                </span>
              </div>
            ))}
          </div>

          {/* Accent bar */}
          <div
            className="h-[3px] w-20 rounded-full"
            style={{ background: 'linear-gradient(90deg, #00c9ff, #3b82f6)' }}
          />
        </div>
      </div>

      {/* ── Form Panel ── */}
      <div
        className="flex-1 flex flex-col items-center justify-center min-h-screen px-6 py-10 sm:px-10"
        style={{ background: '#0c1018' }}
      >
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-10">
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

        <div className="w-full max-w-[420px]">{children}</div>
      </div>
    </div>
  )
}
