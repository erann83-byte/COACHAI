export default function CheckEmailPage() {
  return (
    <div dir="rtl" className="auth-fade-in text-center">
      <div className="text-5xl mb-6">📬</div>
      <h2
        className="text-white mb-3"
        style={{
          fontFamily: 'var(--font-bebas)',
          fontSize: '2rem',
          letterSpacing: '0.04em',
        }}
      >
        בדוק את האימייל שלך
      </h2>
      <p
        className="text-sm leading-relaxed mb-8"
        style={{ color: 'rgba(255,255,255,0.45)', fontFamily: 'var(--font-rubik)' }}
      >
        שלחנו לך קישור לאימות החשבון.
        <br />
        לחץ על הקישור כדי להשלים את ההרשמה.
      </p>
      <a
        href="/login"
        className="inline-block px-6 py-3 rounded-xl text-sm font-medium transition-all"
        style={{
          border: '1px solid rgba(0,201,255,0.3)',
          color: '#00c9ff',
          fontFamily: 'var(--font-rubik)',
          textDecoration: 'none',
        }}
      >
        חזרה להתחברות
      </a>
    </div>
  )
}
