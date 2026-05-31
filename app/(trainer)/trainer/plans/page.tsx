'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

type PlanRow = {
  id: string
  name: string
  description: string | null
  created_at: string
  is_active: boolean
  client_id: string
  clientName: string
  daysCount: number
  exercisesCount: number
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function PlansPage() {
  const router = useRouter()
  const [plans, setPlans] = useState<PlanRow[]>([])
  const [loading, setLoading] = useState(true)
  const [cloning, setCloning] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'active'>('active')
  const [toast, setToast] = useState<string | null>(null)

  async function loadPlans() {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) { router.push('/login'); return }

    const { data: plansData } = await supabase
      .from('workout_plans')
      .select('id, name, description, created_at, is_active, client_id, clients(user_id, profiles!clients_user_id_fkey(full_name))')
      .order('created_at', { ascending: false })

    if (!plansData) { setLoading(false); return }

    // Get days and exercises counts
    const planIds = plansData.map(p => p.id)
    const { data: daysData } = await supabase
      .from('workout_days')
      .select('id, plan_id, is_rest_day, exercises(id)')
      .in('plan_id', planIds)

    const days = daysData ?? []

    setPlans(plansData.map(p => {
      const planDays = days.filter(d => d.plan_id === p.id)
      const trainingDays = planDays.filter(d => !d.is_rest_day)
      const exCount = trainingDays.reduce((sum, d) => sum + ((d.exercises as unknown[])?.length ?? 0), 0)
      const client = p.clients as unknown as { profiles: { full_name: string } | null } | null
      return {
        id: p.id,
        name: p.name,
        description: p.description,
        created_at: p.created_at,
        is_active: p.is_active,
        client_id: p.client_id,
        clientName: client?.profiles?.full_name ?? 'לא ידוע',
        daysCount: trainingDays.length,
        exercisesCount: exCount,
      }
    }))
    setLoading(false)
  }

  useEffect(() => { loadPlans() }, [router])

  async function clonePlan(planId: string) {
    setCloning(planId)
    try {
      const supabase = createClient()

      // Fetch full plan with days and exercises
      const { data: source } = await supabase
        .from('workout_plans')
        .select('name, description, client_id, workout_days(id, day_number, day_name, is_rest_day, order_index, exercises(name, sets, reps, rest_seconds, instructions, order_index))')
        .eq('id', planId)
        .single()

      if (!source) throw new Error('לא נמצאה תוכנית')

      // Create new plan
      const { data: newPlan } = await supabase
        .from('workout_plans')
        .insert({ client_id: source.client_id, name: `${source.name} (עותק)`, description: source.description, is_active: false })
        .select('id')
        .single()

      if (!newPlan) throw new Error('שגיאה ביצירת תוכנית')

      // Copy days + exercises
      for (const day of (source.workout_days as unknown as Array<{
        id: string; day_number: number; day_name: string; is_rest_day: boolean; order_index: number
        exercises: Array<{ name: string; sets: number; reps: string; rest_seconds: number; instructions: string; order_index: number }>
      }>) ?? []) {
        const { data: newDay } = await supabase
          .from('workout_days')
          .insert({ plan_id: newPlan.id, day_number: day.day_number, day_name: day.day_name, is_rest_day: day.is_rest_day, order_index: day.order_index })
          .select('id')
          .single()
        if (newDay && !day.is_rest_day && day.exercises.length > 0) {
          await supabase.from('exercises').insert(
            day.exercises.map(ex => ({ workout_day_id: newDay.id, name: ex.name, sets: ex.sets, reps: ex.reps, rest_seconds: ex.rest_seconds, instructions: ex.instructions, order_index: ex.order_index }))
          )
        }
      }

      setToast('התוכנית שוכפלה בהצלחה ✅')
      setTimeout(() => setToast(null), 3000)
      await loadPlans()
    } catch {
      setToast('שגיאה בשכפול ❌')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setCloning(null)
    }
  }

  async function toggleActive(planId: string, current: boolean, clientId: string) {
    const supabase = createClient()
    if (!current) {
      // Deactivate other plans for same client
      await supabase.from('workout_plans').update({ is_active: false }).eq('client_id', clientId).eq('is_active', true)
    }
    await supabase.from('workout_plans').update({ is_active: !current }).eq('id', planId)
    await loadPlans()
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#0c1018', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(0,201,255,0.15)', borderTopColor: '#00c9ff', animation: 'spin 0.8s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  const filtered = filter === 'active' ? plans.filter(p => p.is_active) : plans

  return (
    <div dir="rtl" style={{ minHeight: '100vh', background: '#0c1018', paddingBottom: 40 }}>
      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: 20, right: '50%', transform: 'translateX(50%)', zIndex: 100, padding: '12px 20px', borderRadius: 12, background: '#1e293b', border: '1px solid rgba(255,255,255,0.15)', fontFamily: 'var(--font-rubik)', fontSize: '0.9rem', color: '#e2e8f0', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          {toast}
        </div>
      )}

      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'rgba(12,16,24,0.97)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'sticky', top: 0, zIndex: 20 }}>
        <Link href="/trainer" style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>←</Link>
        <h1 style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.4rem', color: '#fff', letterSpacing: '0.08em', flex: 1 }}>ספריית תוכניות</h1>
        <div style={{ padding: '3px 10px', borderRadius: 20, background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}>
          <span style={{ fontFamily: 'var(--font-bebas)', fontSize: '1rem', color: '#a855f7' }}>{plans.length}</span>
        </div>
      </header>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '20px 16px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 24 }}>
          {[
            { value: plans.length, label: 'סה"כ תוכניות', icon: '📋' },
            { value: plans.filter(p => p.is_active).length, label: 'פעילות', icon: '✅' },
            { value: [...new Set(plans.map(p => p.client_id))].length, label: 'לקוחות', icon: '👥' },
          ].map(s => (
            <div key={s.label} style={{ padding: '14px 12px', borderRadius: 14, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', marginBottom: 4 }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-bebas)', fontSize: '1.8rem', color: '#a855f7', lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.35)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {[['active', 'פעילות בלבד'], ['all', 'הכל']] .map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val as typeof filter)} style={{ padding: '6px 14px', borderRadius: 20, cursor: 'pointer', fontFamily: 'var(--font-rubik)', fontSize: '0.8rem', background: filter === val ? 'rgba(168,85,247,0.12)' : 'rgba(255,255,255,0.04)', border: filter === val ? '1px solid rgba(168,85,247,0.4)' : '1px solid rgba(255,255,255,0.08)', color: filter === val ? '#a855f7' : 'rgba(255,255,255,0.5)' }}>
              {label}
            </button>
          ))}
        </div>

        {/* Plans list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontFamily: 'var(--font-rubik)', border: '1px dashed rgba(255,255,255,0.1)', borderRadius: 14 }}>
              אין תוכניות להצגה
            </div>
          )}
          {filtered.map(plan => (
            <div key={plan.id} style={{ padding: '16px', borderRadius: 16, background: 'rgba(255,255,255,0.03)', border: `1px solid ${plan.is_active ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.07)'}` }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.95rem', fontWeight: 700, color: '#e2e8f0' }}>{plan.name}</h3>
                    {plan.is_active && (
                      <span style={{ padding: '2px 8px', borderRadius: 10, background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.3)', fontFamily: 'var(--font-rubik)', fontSize: '0.65rem', color: '#a855f7' }}>פעילה</span>
                    )}
                  </div>
                  <Link href={`/trainer/clients/${plan.client_id}`} style={{ textDecoration: 'none' }}>
                    <p style={{ fontFamily: 'var(--font-rubik)', fontSize: '0.78rem', color: '#00c9ff', marginBottom: 6 }}>👤 {plan.clientName} ←</p>
                  </Link>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {[
                      `${plan.daysCount} ימי אימון`,
                      `${plan.exercisesCount} תרגילים`,
                      formatDate(plan.created_at),
                    ].map(badge => (
                      <span key={badge} style={{ padding: '3px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontFamily: 'var(--font-rubik)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{badge}</span>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0 }}>
                  <button
                    onClick={() => clonePlan(plan.id)}
                    disabled={cloning === plan.id}
                    style={{ padding: '7px 12px', borderRadius: 8, cursor: cloning === plan.id ? 'wait' : 'pointer', background: 'rgba(0,201,255,0.08)', border: '1px solid rgba(0,201,255,0.2)', color: '#00c9ff', fontFamily: 'var(--font-rubik)', fontSize: '0.78rem', fontWeight: 600 }}
                  >
                    {cloning === plan.id ? '...' : '📋 שכפל'}
                  </button>
                  <button
                    onClick={() => toggleActive(plan.id, plan.is_active, plan.client_id)}
                    style={{ padding: '7px 12px', borderRadius: 8, cursor: 'pointer', background: plan.is_active ? 'rgba(239,68,68,0.08)' : 'rgba(34,197,94,0.08)', border: plan.is_active ? '1px solid rgba(239,68,68,0.2)' : '1px solid rgba(34,197,94,0.2)', color: plan.is_active ? '#ef4444' : '#22c55e', fontFamily: 'var(--font-rubik)', fontSize: '0.78rem', fontWeight: 600 }}
                  >
                    {plan.is_active ? 'בטל' : 'הפעל'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
