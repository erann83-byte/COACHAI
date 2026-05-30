import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const CLIENT_ROUTES = ['/dashboard', '/chat', '/onboarding']
const TRAINER_ROUTES = ['/trainer']
const AUTH_ROUTES = ['/login', '/signup', '/check-email']

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { session },
  } = await supabase.auth.getSession()
  const user = session?.user ?? null

  const role = (user?.user_metadata?.role as 'client' | 'trainer' | undefined) ?? null

  const isClientRoute = CLIENT_ROUTES.some((r) => pathname.startsWith(r))
  const isTrainerRoute = TRAINER_ROUTES.some((r) => pathname.startsWith(r))
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r))

  // Redirect unauthenticated users away from protected pages
  if (!user && (isClientRoute || isTrainerRoute)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = '/login'
    return NextResponse.redirect(loginUrl)
  }

  // Redirect authenticated users away from auth pages
  if (user && isAuthRoute) {
    const dest = request.nextUrl.clone()
    dest.pathname = role === 'trainer' ? '/trainer' : '/dashboard'
    return NextResponse.redirect(dest)
  }

  // Role guard: client accessing trainer routes
  if (user && role === 'client' && isTrainerRoute) {
    const dest = request.nextUrl.clone()
    dest.pathname = '/dashboard'
    return NextResponse.redirect(dest)
  }

  // Role guard: trainer accessing client-only routes
  if (user && role === 'trainer' && isClientRoute) {
    const dest = request.nextUrl.clone()
    dest.pathname = '/trainer'
    return NextResponse.redirect(dest)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
