import { NextResponse } from 'next/server'

import { assertSameOrigin } from '@/lib/server/csrf'
import { clearSessionCookie } from '@/lib/server/sessionCookie'

/**
 * POST /api/auth/logout
 * CSRF check, then clear the HttpOnly jwt cookie.
 * No gateway revoke today. Middleware and session fetch then see signed out.
 */
export async function POST(request: Request) {
  // Mutating cookie route. Same-origin required before clearing the session.
  const csrf = assertSameOrigin(request)
  if (csrf) return csrf

  const response = NextResponse.json({ success: true })
  // maxAge 0 drops the jwt cookie. Browser JS never held the token.
  clearSessionCookie(response)
  return response
}
