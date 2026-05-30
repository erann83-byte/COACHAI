import { createServiceClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import ClientListUI from '@/components/trainer/ClientListUI'

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'ירידה במשקל',
  muscle_gain: 'בניית שריר',
  general_fitness: 'כושר כללי',
  endurance: 'סיבולת',
}

type ClientRow = {
  id: string
  goal: string | null
  sessions_per_week: number | null
  profiles: { full_name: string; phone: string | null } | null
}

export default async function ClientsPage() {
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

  const processed = clients.map((c) => {
    const count = logs.filter((l) => l.client_id === c.id).length
    const expected = (c.sessions_per_week ?? 4) * 4
    const pct = Math.min(100, Math.round((count / Math.max(1, expected)) * 100))
    return {
      id: c.id,
      name: c.profiles?.full_name ?? 'לא ידוע',
      goalLabel: GOAL_LABELS[c.goal ?? ''] ?? 'לא הוגדר',
      phone: c.profiles?.phone ?? null,
      pct,
      count,
      status: (pct >= 60 ? 'active' : pct >= 30 ? 'medium' : 'inactive') as
        | 'active'
        | 'medium'
        | 'inactive',
    }
  })

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#0c1018', paddingBottom: 40 }}>
      {/* Header */}
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 20px',
          background: 'rgba(12,16,24,0.97)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <Link
          href="/trainer"
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
            color: 'rgba(255,255,255,0.6)',
            fontSize: '1rem',
          }}
        >
          ←
        </Link>
        <h1
          style={{
            fontFamily: 'var(--font-bebas)',
            fontSize: '1.4rem',
            color: '#fff',
            letterSpacing: '0.08em',
          }}
        >
          כל הלקוחות
        </h1>
        <div
          style={{
            marginRight: 'auto',
            padding: '3px 10px',
            borderRadius: 20,
            background: 'rgba(0,201,255,0.08)',
            border: '1px solid rgba(0,201,255,0.2)',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-bebas)',
              fontSize: '1rem',
              color: '#00c9ff',
            }}
          >
            {clients.length}
          </span>
        </div>
      </header>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '20px 16px' }}>
        <ClientListUI clients={processed} />
      </div>
    </div>
  )
}
