import 'server-only'

// Server-only helpers for the HttpOnly jwt cookie. There is no session.ts. This file owns the cookie.
// Auth Route Handlers write it after login. gatewayProxy clears it on upstream 401.
import { NextResponse } from 'next/server'

import { JWT_COOKIE_NAME } from './apiBase'

/**
 * Whether Set-Cookie should include Secure. Production Azure is HTTPS so this is on, but
 * Playwright CI runs prod Node over plain http, so JWT_COOKIE_SECURE=false overrides it there.
 */
function cookieSecure(): boolean {
  const override = process.env.JWT_COOKIE_SECURE?.trim().toLowerCase()
  if (override === 'true' || override === '1') return true
  if (override === 'false' || override === '0') return false
  return process.env.NODE_ENV === 'production'
}

/**
 * HttpOnly session cookie options shared by auth bridges and 401 clear.
 * Browser JS cannot read this cookie. Middleware and Route Handlers can.
 */
function sessionCookieOptions(maxAge?: number) {
  return {
    // Token stays off document.cookie. Only the BFF and proxy read it.
    httpOnly: true,
    // Secure on real HTTPS prod. Off for local/CI HTTP via JWT_COOKIE_SECURE=false.
    secure: cookieSecure(),
    // Lax keeps the cookie on top-level navigations while blocking most CSRF POSTs.
    // assertSameOrigin in csrf.ts still guards mutating BFF routes.
    sameSite: 'lax' as const,
    path: '/',
    // Omit maxAge for a browser-session cookie (Remember me unchecked).
    // Remember me passes JWT_MAX_AGE_SECONDS (24h) from apiBase.
    ...(maxAge != null ? { maxAge } : {}),
  }
}

/**
 * Writes the jwt into the HttpOnly cookie on a NextResponse, after login, email verify,
 * or email change confirm. The token stays in Set-Cookie, never in the JSON body.
 */
export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAge?: number,
): void {
  response.cookies.set(JWT_COOKIE_NAME, token, sessionCookieOptions(maxAge))
}

/**
 * Clears the session cookie on logout or a gateway 401. maxAge 0 drops the jwt cookie
 * immediately, so middleware treats the visitor as signed out on the next request.
 */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(JWT_COOKIE_NAME, '', sessionCookieOptions(0))
}
