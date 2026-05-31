'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

const GOAL_LABELS: Record<string, string> = { weight_loss: 'ירידה במשקל', muscle_gain: 'בניית שריר', general_fitness: 'כושר כללי', endurance: 'סיבולת' }
const LEVEL_LABELS: Record<string, string> = { beginner: 'מתחיל', intermediate: 'בינוני', advanced: 'מתקדם' }
const DIFFICULTY: Record<number, string> = { 1: '😴', 2: '🙂', 3: '💪', 4: '🔥', 5: '⚡' }

type Profile = { full_name: string; phone: string | null; created_at: string }
type ClientData = { id: string; goal: string | null; fitness_level: string | null; sessions_per_week: number | null; physical_limitations: string | null; profiles: Profile | null }
type Log = { id: string; completed_at: string; difficulty_rating: number | null; notes: string | null }
type ChatMsg = { content: string; role: string; created_at: string }
type Plan = { name: string; description: string | null }

function formatDate(iso: string) { return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' }) }
function formatTime(iso: string) { return new Date(iso).toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' }) }
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 20, padding: '18px 16px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
      <h3 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.1em', marginBottom: 14 }}>{title}</h3>
      {children}
    </div>
  )
}

export default function ClientDetailClient({ clientId }: { clientId: string }) {
  const router = useRouter()
  const [clientData, setClientData] = useState<ClientData | null>(null)
  const [logs, setLogs] = useState<Log[]>([])
  const [chatMessages, setChatMessages] = useState<ChatMsg[]>([])
  const [plan, setPlan] = useState<Plan | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/login'); return }

      const startOfMonth = new Date()
      startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)

      const [clientRes, logsRes, chatRes, planRes] = await Promise.all([
        supabase.from('clients').select('id, goal, fitness_level, sessions_per_week, physical_limitations, profiles!clients_user_id_fkey(full_name, phone, created_at)').eq('id', clientId).single(),
        supabase.from('workout_logs').select('id, completed_at, difficulty_rating, notes').eq('client_id', clientId).order('completed_at', { ascending: false }).limit(15),
        supabase.from('chat_messages').select('content, role, created_at').eq('client_id', clientId).order('created_at', { ascending: false }).limit(20),
        supabase.from('workout_plans').select('name, description').eq('client_id', clientId).eq('is_active', true).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      ])

      if (!clientRes.data) { router.push('/trainer/clients'); return }
      setClientData(clientRes.data as unknown as ClientData)
      setLogs((logsRes.data ?? []) as Log[])
      setChatMessages((chatRes.data ?? []) as ChatMsg[])
      setPlan(planRes.data as Plan | null)
      setLoading(false)
    }
    load()
  }, [clientId, router])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0c1018', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(0,201,255,0.15)', borderTopColor: '#00c9ff', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
  if (!clientData) return null

  const name = clientData.profiles?.full_name ?? 'לא ידוע'
  const phone = clientData.profiles?.phone ?? null
  const joinDate = clientData.profiles?.created_at ? formatDate(clientData.profiles.created_at) : 'לא ידוע'
  const startOfMonth = new Date(); startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
  const expectedMonthly = (clientData.sessions_per_week ?? 4) * 4
  const monthLogs = logs.filter(l => new Date(l.completed_at) >= startOfMonth).length
  const pct = Math.min(100, Math.round((monthLogs / Math.max(1, expectedMonthly)) * 100))
  const statusDot = pct >= 60 ? '#22c55e' : pct >= 30 ? '#f59e0b' : '#ef4444'
  const userChats = chatMessages.filter(m => m.role === 'user')
  const waLink = phone ? `https://wa.me/972${phone.replace(/\D/g, '').replace(/^0/, '')}` : null

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#0c1018', paddingBottom: 40 }}>
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'rgba(12,16,24,0.97)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'sticky', top: 0, zIndex: 20 }}>
        <Link href="/trainer/clients" style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>←</Link>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.4rem', color: '#fff', letterSpacing: '0.06em', lineHeight: 1 }}>{name}</h1>
        </div>
        <div style={{ padding: '4px 10px', borderRadius: 20, background: 'rgba(0,201,255,0.08)', border: '1px solid rgba(0,201,255,0.2)' }}>
          <span style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.75rem', color: '#00c9ff', fontWeight: 500 }}>
            {GOAL_LABELS[clientData.goal ?? ''] ?? 'לא הוגדר'}
          </span>
        </div>
      </header>

      <div style={{ maxWidth: 780, margin: '0 auto', padding: '20px 16px' }}>
        {/* Info chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {[
            { label: 'רמת כושר', value: LEVEL_LABELS[clientData.fitness_level ?? ''] ?? 'לא הוגדר' },
            { label: 'הצטרף', value: joinDate },
            { label: 'אימונים/שבוע', value: `${clientData.sessions_per_week ?? '?'}` },
            ...(clientData.physical_limitations ? [{ label: 'מגבלות', value: clientData.physical_limitations }] : []),
          ].map(({ label, value }) => (
            <div key={label} style={{ padding: '8px 12px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.65rem', color: 'rgba(255,255,255,0.35)', marginBottom: 2 }}>{label}</p>
              <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.85rem', fontWeight: 600, color: '#e2e8f0' }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Progress */}
        <Section title="📊 ביצוע החודש">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 }}>
            <p style={{ fontFamily: 'var(--font-bebas)', fontSize: '3rem', color: statusDot, lineHeight: 1 }}>{pct}%</p>
            <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', paddingBottom: 6 }}>{monthLogs} מתוך {expectedMonthly} אימונים</p>
          </div>
          <div style={{ height: 8, background: 'rgba(255,255,255,0.07)', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 99, width: `${pct}%`, background: statusDot, boxShadow: `0 0 10px ${statusDot}88` }} />
          </div>
          {plan && <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', marginTop: 10 }}>📋 תוכנית: {plan.name}</p>}
        </Section>

        {/* Workout logs */}
        <Section title="🏋️ יומן אימונים">
          {logs.length === 0 ? (
            <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '12px 0' }}>אין אימונים עדיין</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {logs.map(log => (
                <div key={log.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{log.difficulty_rating ? DIFFICULTY[log.difficulty_rating] : '💪'}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{formatDate(log.completed_at)}</span>
                      <span style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)' }}>{formatTime(log.completed_at)}</span>
                    </div>
                    {log.notes && (
                      <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>
                        &ldquo;{log.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Section>

        {/* AI Chat questions */}
        {userChats.length > 0 && (
          <Section title="💬 שאלות ל-AI Coach">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {userChats.slice(0, 5).map((msg, i) => (
                <div key={i} style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(0,201,255,0.04)', border: '1px solid rgba(0,201,255,0.1)' }}>
                  <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.65)' }}>&ldquo;{msg.content}&rdquo;</p>
                  <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.65rem', color: 'rgba(255,255,255,0.25)', marginTop: 4 }}>{formatDate(msg.created_at)} · {formatTime(msg.created_at)}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* WhatsApp */}
        {waLink ? (
          <a href={waLink} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, width: '100%', padding: '16px 20px', borderRadius: 16, background: 'rgba(37,211,102,0.1)', border: '1px solid rgba(37,211,102,0.3)', color: '#25d366', textDecoration: 'none', fontFamily: 'var(--font-rubik)', fontSize: '0.95rem', fontWeight: 700 }}>
            <span style={{ fontSize: '1.3rem' }}>📱</span> שלח הודעה ב-WhatsApp
          </a>
        ) : (
          <div style={{ padding: '14px 20px', borderRadius: 16, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', textAlign: 'center', fontFamily: 'var(--font-rubik)', fontSize: '0.85rem', color: 'rgba(255,255,255,0.3)' }}>
            מספר טלפון לא הוגדר
          </div>
        )}
      </div>
    </div>
  )
}
