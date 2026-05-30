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

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${bebas.variable} ${rubik.variable} min-h-screen`}
      style={{
        background: '#0c1018',
        fontFamily: 'var(--font-rubik), sans-serif',
        color: '#e2e8f0',
      }}
    >
      {children}
    </div>
  )
}
