'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceClient } from '@/lib/supabase/service'
import { redirect } from 'next/navigation'

export type AuthState = { error: string } | null

export async function loginAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) return { error: 'יש למלא את כל השדות' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) return { error: translateAuthError(error.message) }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'שגיאה בהתחברות. נסה שנית.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role === 'trainer') {
    redirect('/trainer')
  }

  const { data: client } = await supabase
    .from('clients')
    .select('onboarding_completed')
    .eq('user_id', user.id)
    .single()

  if (client?.onboarding_completed) {
    redirect('/dashboard')
  } else {
    redirect('/onboarding')
  }
}

export async function signupAction(
  _prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('full_name') as string
  const role = (formData.get('role') as string) || 'client'
  const trainerCode = formData.get('trainer_code') as string

  if (!email || !password || !fullName) return { error: 'יש למלא את כל השדות' }
  if (password.length < 6) return { error: 'הסיסמה חייבת להכיל לפחות 6 תווים' }
  if (role === 'trainer' && trainerCode !== 'ITAI2024') {
    return { error: 'קוד מאמן שגוי. פנה לאיתי לקבלת הקוד.' }
  }

  const supabase = await createClient()
  console.log('[signup] calling signUp for:', email)
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role } },
  })
  console.log('[signup] result:', { userId: data.user?.id, hasSession: !!data.session, error: error?.message })

  if (error) return { error: translateAuthError(error.message) }

  // Ensure profile + client exist (fallback if trigger failed)
  if (data.user) {
    try {
      const service = createServiceClient()
      const { data: existingProfile } = await service
        .from('profiles')
        .select('id')
        .eq('id', data.user.id)
        .single()

      if (!existingProfile) {
        await service.from('profiles').insert({
          id: data.user.id,
          full_name: fullName,
          role,
        })

        if (role === 'client') {
          const { data: trainer } = await service
            .from('profiles')
            .select('id')
            .eq('role', 'trainer')
            .single()

          await service.from('clients').insert({
            user_id: data.user.id,
            trainer_id: trainer?.id ?? null,
          })
        }
      }
    } catch (e) {
      console.error('Profile creation fallback failed:', e)
      // Don't block signup — trigger may have succeeded
    }
  }

  if (!data.session) {
    redirect('/check-email')
  }

  redirect(role === 'trainer' ? '/trainer' : '/onboarding')
}

function translateAuthError(message: string): string {
  const map: Record<string, string> = {
    'Invalid login credentials': 'אימייל או סיסמה שגויים',
    'Email not confirmed': 'יש לאמת את האימייל תחילה — בדוק את תיבת הדואר שלך',
    'User already registered': 'כבר קיים משתמש עם אימייל זה',
    'Password should be at least 6 characters': 'הסיסמה חייבת להכיל לפחות 6 תווים',
    'signup is disabled': 'ההרשמה מושבתת כרגע',
    'Email rate limit exceeded': 'יותר מדי ניסיונות. נסה שוב בעוד מספר דקות.',
    'Database error saving new user': 'שגיאה ביצירת החשבון. נסה שוב.',
    'Anonymous sign-ins are disabled': 'יש למלא אימייל וסיסמה',
  }
  return map[message] ?? `שגיאה: ${message}`
}
