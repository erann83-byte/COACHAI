import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { workout_day_id, difficulty_rating, notes } = await request.json()
  if (!workout_day_id) {
    return NextResponse.json({ error: 'workout_day_id is required' }, { status: 400 })
  }

  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!client) return NextResponse.json({ error: 'Client not found' }, { status: 404 })

  const { error } = await supabase.from('workout_logs').insert({
    client_id: client.id,
    workout_day_id,
    difficulty_rating: difficulty_rating ?? null,
    notes: notes ?? null,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ success: true })
}
