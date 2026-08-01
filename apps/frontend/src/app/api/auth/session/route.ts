import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { getInternalApiBase, JWT_COOKIE_NAME } from '@/lib/server/apiBase'
import { clearSessionCookie } from '@/lib/server/sessionCookie'
import { getRoleFromToken, type UserRole } from '@/lib/auth'

// Shape of gateway /auth/me data used to fill the browser session payload.
type AuthMeData = {
  role: UserRole
  email: string
  firstName?: string
  lastName?: string
}

// Cookie may still be percent-encoded from legacy client writes during rollout.
function decodeCookieToken(raw: string): string {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

/**
 * GET /api/auth/session
 * Live session recheck for the browser UI (nav, AuthGate, account headers).
 * Reads the HttpOnly jwt cookie, then calls gateway /auth/me via INTERNAL_API_URL.
 * Middleware only peeks at the role claim on Edge. This route is the source of truth for enabled users.
 */
export async function GET() {
  const cookieStore = await cookies()
  const raw = cookieStore.get(JWT_COOKIE_NAME)?.value
  if (!raw) {
    // No cookie. Soft unauthenticated payload for fetchAuthSession.
    return NextResponse.json({
      authenticated: false,
      role: null,
      email: null,
      firstName: null,
      lastName: null,
    })
  }

  const token = decodeCookieToken(raw)
  const roleFromToken = getRoleFromToken(token)
  if (!roleFromToken) {
    // Expired or malformed claim. Clear the cookie so Edge middleware matches.
    const response = NextResponse.json({
      authenticated: false,
      role: null,
      email: null,
      firstName: null,
      lastName: null,
    })
    clearSessionCookie(response)
    return response
  }

  try {
    // Bearer from the HttpOnly cookie. Goes to auth-service /auth/me through the gateway.
    const upstream = await fetch(`${getInternalApiBase()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
      // Bound wait so a hung gateway cannot stall every header session refresh.
      signal: AbortSignal.timeout(5_000),
    })

    if (upstream.status === 401) {
      // Gateway rejected the token (revoked, disabled, or bad signature). Drop the cookie.
      const response = NextResponse.json({
        authenticated: false,
        role: null,
        email: null,
        firstName: null,
        lastName: null,
      })
      clearSessionCookie(response)
      return response
    }

    if (!upstream.ok) {
      // Soft: cookie still present. Return token claims without profile names.
      return NextResponse.json({
        authenticated: true,
        role: roleFromToken,
        email: null,
        firstName: null,
        lastName: null,
      })
    }

    const json = (await upstream.json()) as { data?: AuthMeData }
    const data = json?.data
    // Prefer live /auth/me fields. Fall back to the Edge-decoded role if data is thin.
    return NextResponse.json({
      authenticated: true,
      role: data?.role ?? roleFromToken,
      email: data?.email ?? null,
      firstName: data?.firstName ?? null,
      lastName: data?.lastName ?? null,
    })
  } catch {
    // Gateway unreachable. Soft-authenticated from the cookie so UI is not locked out of nav.
    return NextResponse.json({
      authenticated: true,
      role: roleFromToken,
      email: null,
      firstName: null,
      lastName: null,
    })
  }
}
