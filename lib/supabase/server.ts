import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Uses getSession() (reads JWT from cookie — no network call) instead of getUser().
// getUser() makes a server→Supabase network call which fails behind corporate proxy.
// RLS still enforces data security independently.
export async function getSessionUser() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()
  return { supabase, user: session?.user ?? null }
}

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — cookies can't be set
          }
        },
      },
    }
  )
}
