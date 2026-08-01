import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import { NextResponse } from 'next/server'

import { getInternalApiBase, JWT_MAX_AGE_SECONDS } from '@/lib/server/apiBase'
import { assertSameOrigin } from '@/lib/server/csrf'
import { setSessionCookie } from '@/lib/server/sessionCookie'
import type { UserRole } from '@/lib/auth'

// Browser JSON body. rememberMe controls whether the jwt cookie gets maxAge.
type LoginBody = {
  email?: string
  password?: string
  rememberMe?: boolean
}

// auth-service login payload. token becomes the HttpOnly cookie, not the JSON response.
type GatewayLoginData = {
  token: string
  expiresIn?: string
  role?: UserRole
  firstName?: string
  lastName?: string
  email?: string
}

/**
 * POST /api/auth/login
 * CSRF check, then gateway /auth/login via INTERNAL_API_URL.
 * On success the JWT goes into an HttpOnly Set-Cookie. Token is never returned to JS.
 * JSON body only carries role and profile fields for the UI redirect.
 */
export async function POST(request: Request) {
  // Mutating cookie route. Block cross-site Origin before touching credentials.
  const csrf = assertSameOrigin(request)
  if (csrf) return csrf

  let body: LoginBody
  try {
    body = (await request.json()) as LoginBody
  } catch {
    // Non-JSON body. Reject before calling the gateway.
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Try again.' },
      { status: 400 },
    )
  }

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  const password = typeof body.password === 'string' ? body.password : ''
  if (!email || !password) {
    // Client validation should catch this. Keep a server guard anyway.
    return NextResponse.json(
      { success: false, message: 'Email and password are required.' },
      { status: 400 },
    )
  }

  // Direct to the Spring gateway. Never loop back into Next /api/v1.
  const upstream = await fetch(`${getInternalApiBase()}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    cache: 'no-store',
  })

  const json = (await upstream.json().catch(() => null)) as {
    success?: boolean
    message?: string
    data?: GatewayLoginData
  } | null

  if (!upstream.ok || !json?.data?.token) {
    // Auth-service error message when present. Otherwise a generic sign-in failure.
    return NextResponse.json(
      {
        success: false,
        message: sanitizeApiMessage(json?.message, 'Your email or password is incorrect. Try again.'),
      },
      { status: upstream.status || 401 },
    )
  }

  const { token, role, firstName, lastName, email: dataEmail } = json.data
  // Success payload for the browser. JWT stays out of this JSON on purpose.
  const response = NextResponse.json({
    success: true,
    data: {
      role: role ?? null,
      firstName: firstName ?? null,
      lastName: lastName ?? null,
      email: dataEmail ?? email,
    },
  })

  // Remember me: persistent cookie up to JWT lifetime. Unchecked: browser-session cookie.
  if (body.rememberMe) {
    setSessionCookie(response, token, JWT_MAX_AGE_SECONDS)
  } else {
    setSessionCookie(response, token)
  }
  return response
}
