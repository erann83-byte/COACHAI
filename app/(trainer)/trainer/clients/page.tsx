'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'ירידה במשקל', muscle_gain: 'בניית שריר',
  general_fitness: 'כושר כללי', endurance: 'סיבולת',
}

type ClientItem = {
  id: string; name: string; goalLabel: string
  pct: number; count: number; status: 'active' | 'medium' | 'inactive'
}

const AVATAR_COLORS = ['#00c9ff', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#22c55e']
function avatarColor(name: string) {
  return AVATAR_COLORS[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
}
function initials(name: string) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}
const STATUS_INFO = {
  active: { dot: '#22c55e', label: 'פעיל' },
  medium: { dot: '#f59e0b', label: 'בינוני' },
  inactive: { dot: '#ef4444', label: 'לא פעיל' },
}

export default function ClientsPage() {
  const router = useRouter()
  const [clients, setClients] = useState<ClientItem[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/login'); return }

      const startOfMonth = new Date()
      startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)

      const [clientsRes, logsRes] = await Promise.all([
        supabase.from('clients').select('id, goal, sessions_per_week, profiles!clients_user_id_fkey(full_name)').eq('onboarding_completed', true),
        supabase.from('workout_logs').select('client_id').gte('completed_at', startOfMonth.toISOString()),
      ])

      const raw = (clientsRes.data ?? []) as unknown as Array<{ id: string; goal: string | null; sessions_per_week: number | null; profiles: { full_name: string } | null }>
      const logs = logsRes.data ?? []

      setClients(raw.map(c => {
        const count = logs.filter(l => l.client_id === c.id).length
        const pct = Math.min(100, Math.round((count / Math.max(1, (c.sessions_per_week ?? 4) * 4)) * 100))
        return {
          id: c.id,
          name: c.profiles?.full_name ?? 'לא ידוע',
          goalLabel: GOAL_LABELS[c.goal ?? ''] ?? 'לא הוגדר',
          pct, count,
          status: (pct >= 60 ? 'active' : pct >= 30 ? 'medium' : 'inactive') as ClientItem['status'],
        }
      }))
      setLoading(false)
    }
    load()
  }, [router])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0c1018', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(0,201,255,0.15)', borderTopColor: '#00c9ff', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const filtered = filter === 'all' ? clients : clients.filter(c => filter === 'active' ? c.count > 0 : c.count === 0)

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#0c1018', paddingBottom: 40 }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'rgba(12,16,24,0.97)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'sticky', top: 0, zIndex: 20 }}>
        <Link href="/trainer" style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>←</Link>
        <h1 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.4rem', color: '#fff', letterSpacing: '0.08em' }}>כל הלקוחות</h1>
        <div style={{ marginRight: 'auto', padding: '3px 10px', borderRadius: 20, background: 'rgba(0,201,255,0.08)', border: '1px solid rgba(0,201,255,0.2)' }}>
          <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1rem', color: '#00c9ff' }}>{clients.length}</span>
        </div>
      </header>

      <div style={{ maxWidth: 860, margin: '0 auto', padding: '20px 16px' }}>
        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {[['all', 'הכל'], ['active', 'פעילים'], ['inactive', 'לא פעילים']] .map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val as typeof filter)} style={{
              padding: '6px 14px', borderRadius: 20, cursor: 'pointer',
              fontFamily: 'var(--font-rubik)', fontSize: '0.8rem',
              background: filter === val ? 'rgba(0,201,255,0.12)' : 'rgba(255,255,255,0.04)',
              border: filter === val ? '1px solid rgba(0,201,255,0.4)' : '1px solid rgba(255,255,255,0.08)',
              color: filter === val ? '#00c9ff' : 'rgba(255,255,255,0.5)',
            }}>{label}</button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-rubik)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 14 }}>
              אין לקוחות בקטגוריה זו
            </div>
          )}
          {filtered.map(c => {
            const { dot, label } = STATUS_INFO[c.status]
            const color = avatarColor(c.name)
            return (
              <Link key={c.id} href={`/trainer/clients/${c.id}`} style={{ textDecoration: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 14px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', cursor: 'pointer' }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: `${color}22`, border: `2px solid ${color}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-bebas)', fontSize: '1rem', color, flexShrink: 0 }}>
                    {initials(c.name)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', fontWeight: 600, color: '#e2e8f0', marginBottom: 3 }}>{c.name}</p>
                    <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.35)' }}>{c.goalLabel} · {c.count} אימונים החודש</p>
                  </div>
                  <div style={{ textAlign: 'left', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, justifyContent: 'flex-end' }}>
                      <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.2rem', color: dot }}>{c.pct}%</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 20, background: `${dot}22`, border: `1px solid ${dot}44` }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: dot }} />
                      <span style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.65rem', color: dot, fontWeight: 500 }}>{label}</span>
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
