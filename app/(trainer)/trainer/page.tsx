import { createServiceClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

// ── Types ──────────────────────────────────────────────────────────────
type ClientRow = {
  id: string
  goal: string | null
  sessions_per_week: number | null
  profiles: { full_name: string; phone: string | null } | null
}

// ── Helpers ─────────────────────────────────────────────────────────────
const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'ירידה במשקל',
  muscle_gain: 'בניית שריר',
  general_fitness: 'כושר כללי',
  endurance: 'סיבולת',
}

function initials(name: string) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
}

const AVATAR_COLORS = ['#00c9ff', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e']
function avatarColor(name: string) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

function statusInfo(pct: number) {
  if (pct >= 60) return { dot: '#22c55e', label: 'פעיל' }
  if (pct >= 30) return { dot: '#f59e0b', label: 'בינוני' }
  return { dot: '#ef4444', label: 'לא פעיל' }
}

// ── Logout action ───────────────────────────────────────────────────────
async function logoutAction() {
  'use server'
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

// ── Page ────────────────────────────────────────────────────────────────
export default async function TrainerPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const service = createServiceClient()

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [clientsRes, logsRes] = await Promise.all([
    service
      .from('clients')
      .select('id, goal, sessions_per_week, profiles(full_name, phone)')
      .eq('onboarding_completed', true),
    service
      .from('workout_logs')
      .select('client_id')
      .gte('completed_at', startOfMonth.toISOString()),
  ])

  const clients = (clientsRes.data ?? []) as unknown as ClientRow[]
  const logs = logsRes.data ?? []

  // Stats
  const clientStats = clients.map((c) => {
    const count = logs.filter((l) => l.client_id === c.id).length
    const expected = (c.sessions_per_week ?? 4) * 4
    const pct = Math.min(100, Math.round((count / Math.max(1, expected)) * 100))
    return { ...c, count, pct }
  })

  const totalClients = clientStats.length
  const activeClients = clientStats.filter((c) => c.count > 0).length
  const avgPct =
    totalClients > 0
      ? Math.round(clientStats.reduce((s, c) => s + c.pct, 0) / totalClients)
      : 0
  const totalLogs = logs.length

  const STATS = [
    { value: totalClients, label: 'סה"כ לקוחות', icon: '👥' },
    { value: activeClients, label: 'פעילים החודש', icon: '🔥' },
    { value: `${avgPct}%`, label: 'ממוצע ביצוע', icon: '📊' },
    { value: totalLogs, label: 'אימונים בוצעו', icon: '💪' },
  ]

  const previewClients = clientStats.slice(0, 6)

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#0c1018', paddingBottom: 40 }}>
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          background: 'rgba(12,16,24,0.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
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
              letterSpacing: '0.12em',
              color: 'rgba(255,255,255,0.9)',
            }}
          >
            COACHAI
          </span>
        </div>

        <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.55)' }}>
          שלום, איתי 👋
        </p>

        <div style={{ display: 'flex', gap: 8 }}>
          <Link
            href="/trainer/clients"
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              background: 'rgba(0,201,255,0.08)',
              border: '1px solid rgba(0,201,255,0.2)',
              color: '#00c9ff',
              textDecoration: 'none',
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.8rem',
              fontWeight: 500,
            }}
          >
            כל הלקוחות
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              style={{
                padding: '6px 12px',
                borderRadius: 8,
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: 'rgba(255,255,255,0.4)',
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.8rem',
                cursor: 'pointer',
              }}
            >
              התנתק
            </button>
          </form>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px 20px' }}>
        {/* Stats row */}
        <div
          className="auth-fade-in"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: 12,
            marginBottom: 28,
          }}
        >
          {STATS.map((stat) => (
            <div
              key={stat.label}
              style={{
                padding: '18px 16px',
                borderRadius: 16,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <span style={{ fontSize: '1.5rem' }}>{stat.icon}</span>
              <p
                style={{
                  fontFamily: 'var(--font-bebas)',
                  fontSize: '2.2rem',
                  color: '#00c9ff',
                  lineHeight: 1,
                  letterSpacing: '0.02em',
                }}
              >
                {stat.value}
              </p>
              <p
                style={{
                  fontFamily: 'var(--font-rubik)',
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.4)',
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Section title */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--font-bebas)',
              fontSize: '1.3rem',
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '0.1em',
            }}
          >
            הלקוחות שלי
          </h2>
          <Link
            href="/trainer/clients"
            style={{
              fontFamily: 'var(--font-rubik)',
              fontSize: '0.8rem',
              color: '#00c9ff',
              textDecoration: 'none',
            }}
          >
            ראה הכל ({totalClients}) →
          </Link>
        </div>

        {/* Client list */}
        <div className="auth-fade-in-1" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {previewClients.length === 0 && (
            <div
              style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'rgba(255,255,255,0.3)',
                fontFamily: 'var(--font-rubik)',
                fontSize: '0.9rem',
                border: '1px dashed rgba(255,255,255,0.1)',
                borderRadius: 14,
              }}
            >
              אין לקוחות עדיין. שתף את קישור ההרשמה!
            </div>
          )}
          {previewClients.map((c) => {
            const name = c.profiles?.full_name ?? 'לא ידוע'
            const { dot, label } = statusInfo(c.pct)
            const color = avatarColor(name)

            return (
              <Link
                key={c.id}
                href={`/trainer/clients/${c.id}`}
                style={{ textDecoration: 'none' }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    transition: 'background 0.15s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) =>
                    ((e.currentTarget as HTMLElement).style.background =
                      'rgba(255,255,255,0.05)')
                  }
                  onMouseLeave={(e) =>
                    ((e.currentTarget as HTMLElement).style.background =
                      'rgba(255,255,255,0.03)')
                  }
                >
                  {/* Avatar */}
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: `${color}22`,
                      border: `2px solid ${color}55`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'var(--font-bebas)',
                      fontSize: '1rem',
                      color,
                      flexShrink: 0,
                    }}
                  >
                    {initials(name)}
                  </div>

                  {/* Name + goal */}
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontFamily: 'var(--font-rubik)',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: '#e2e8f0',
                        marginBottom: 2,
                      }}
                    >
                      {name}
                    </p>
                    <p
                      style={{
                        fontFamily: 'var(--font-rubik)',
                        fontSize: '0.7rem',
                        color: 'rgba(255,255,255,0.35)',
                      }}
                    >
                      {GOAL_LABELS[c.goal ?? ''] ?? 'לא הוגדר'} · {c.count} אימונים החודש
                    </p>
                  </div>

                  {/* Status */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-bebas)',
                        fontSize: '1.1rem',
                        color: dot,
                        lineHeight: 1,
                      }}
                    >
                      {c.pct}%
                    </span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '3px 8px',
                        borderRadius: 20,
                        background: `${dot}22`,
                        border: `1px solid ${dot}44`,
                      }}
                    >
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: dot,
                        }}
                      />
                      <span
                        style={{
                          fontFamily: 'var(--font-rubik)',
                          fontSize: '0.65rem',
                          color: dot,
                          fontWeight: 500,
                        }}
                      >
                        {label}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
