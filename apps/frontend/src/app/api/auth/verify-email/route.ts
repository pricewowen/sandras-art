import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import { NextResponse } from 'next/server'

import { getInternalApiBase, JWT_MAX_AGE_SECONDS } from '@/lib/server/apiBase'
import { assertSameOrigin } from '@/lib/server/csrf'
import { setSessionCookie } from '@/lib/server/sessionCookie'
import type { UserRole } from '@/lib/auth'

// Email-link token from the verify page, not the session jwt.
type VerifyBody = { token?: string }

// auth-service verify payload. token becomes the new HttpOnly session cookie.
type VerifyData = {
  token: string
  role: UserRole
  email?: string
  firstName?: string
  lastName?: string
}

/**
 * POST /api/auth/verify-email
 * CSRF check, then gateway /auth/verify-email via INTERNAL_API_URL.
 * On success the session JWT goes into an HttpOnly cookie. Token is not in the JSON body.
 */
export async function POST(request: Request) {
  // Mutating cookie route. Same-origin before consuming the email verification token.
  const csrf = assertSameOrigin(request)
  if (csrf) return csrf

  let body: VerifyBody
  try {
    body = (await request.json()) as VerifyBody
  } catch {
    // Non-JSON body. Reject before calling the gateway.
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Try again.' },
      { status: 400 },
    )
  }

  // Email-link token from the verify page query, not the session jwt cookie.
  const verifyToken = typeof body.token === 'string' ? body.token.trim() : ''
  if (!verifyToken) {
    return NextResponse.json(
      { success: false, message: 'This verification link is missing or invalid.' },
      { status: 400 },
    )
  }

  // Direct to the gateway. Never loop back into Next /api/v1.
  const upstream = await fetch(`${getInternalApiBase()}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: verifyToken }),
    cache: 'no-store',
  })

  const json = (await upstream.json().catch(() => null)) as {
    success?: boolean
    message?: string
    data?: VerifyData
  } | null

  if (!upstream.ok || !json?.data?.token) {
    return NextResponse.json(
      {
        success: false,
        message: sanitizeApiMessage(
          json?.message,
          'This verification link is invalid or expired. Request a new one.',
        ),
      },
      { status: upstream.status || 400 },
    )
  }

  const { token, role, email, firstName, lastName } = json.data
  // Profile fields for the UI. Session JWT stays in Set-Cookie only.
  const response = NextResponse.json({
    success: true,
    data: { role, email: email ?? null, firstName: firstName ?? null, lastName: lastName ?? null },
  })
  // Persistent cookie matches JWT lifetime so the new account stays signed in after verify.
  setSessionCookie(response, token, JWT_MAX_AGE_SECONDS)
  return response
}
