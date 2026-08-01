import { sanitizeApiMessage } from '@/lib/errors/userFacingMessage'
import { NextResponse } from 'next/server'

import { getInternalApiBase, JWT_MAX_AGE_SECONDS } from '@/lib/server/apiBase'
import { assertSameOrigin } from '@/lib/server/csrf'
import { setSessionCookie } from '@/lib/server/sessionCookie'
import type { UserRole } from '@/lib/auth'

// Email-link token from the confirm page, not the session jwt.
type ConfirmBody = { token?: string }

// auth-service confirm payload. token replaces the previous HttpOnly session cookie.
type ConfirmData = {
  token: string
  role: UserRole
  email?: string
  firstName?: string
  lastName?: string
}

/**
 * POST /api/auth/confirm-email-change
 * CSRF check, then gateway /auth/confirm-email-change via INTERNAL_API_URL.
 * On success the new session JWT replaces the HttpOnly cookie (rotated claims include new email).
 */
export async function POST(request: Request) {
  // Mutating cookie route. Same-origin before consuming the email-change confirmation token.
  const csrf = assertSameOrigin(request)
  if (csrf) return csrf

  let body: ConfirmBody
  try {
    body = (await request.json()) as ConfirmBody
  } catch {
    // Non-JSON body. Reject before calling the gateway.
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Try again.' },
      { status: 400 },
    )
  }

  // Email-link token from the confirm page query, not the session jwt cookie.
  const confirmToken = typeof body.token === 'string' ? body.token.trim() : ''
  if (!confirmToken) {
    return NextResponse.json(
      { success: false, message: 'This confirmation link is missing or invalid.' },
      { status: 400 },
    )
  }

  // Direct to the gateway. Never loop back into Next /api/v1.
  const upstream = await fetch(`${getInternalApiBase()}/auth/confirm-email-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: confirmToken }),
    cache: 'no-store',
  })

  const json = (await upstream.json().catch(() => null)) as {
    success?: boolean
    message?: string
    data?: ConfirmData
  } | null

  if (!upstream.ok || !json?.data?.token) {
    return NextResponse.json(
      {
        success: false,
        message: sanitizeApiMessage(
          json?.message,
          'This confirmation link is invalid or expired. Request a new one.',
        ),
      },
      { status: upstream.status || 400 },
    )
  }

  const { token, role, email, firstName, lastName } = json.data
  // Profile fields for the UI. Rotated JWT stays in Set-Cookie only.
  const response = NextResponse.json({
    success: true,
    data: { role, email: email ?? null, firstName: firstName ?? null, lastName: lastName ?? null },
  })
  // Replace the previous session cookie with the new JWT from auth-service.
  setSessionCookie(response, token, JWT_MAX_AGE_SECONDS)
  return response
}
