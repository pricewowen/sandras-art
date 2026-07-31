import 'server-only'

import { NextResponse } from 'next/server'

import { JWT_COOKIE_NAME } from './apiBase'

/**
 * HttpOnly session cookie options shared by auth bridges and 401 clear.
 * Browser JS cannot read this cookie. Middleware and Route Handlers can.
 */
function sessionCookieOptions(maxAge?: number) {
  return {
    // Token stays off document.cookie. Only the BFF and Edge middleware read it.
    httpOnly: true,
    // Secure cookies in production so the jwt never travels over plain HTTP.
    secure: process.env.NODE_ENV === 'production',
    // Lax keeps the cookie on top-level navigations while blocking most CSRF POSTs.
    sameSite: 'lax' as const,
    path: '/',
    // Omit maxAge for a browser-session cookie (Remember me unchecked).
    ...(maxAge != null ? { maxAge } : {}),
  }
}

/**
 * Write the JWT into the HttpOnly cookie on a NextResponse.
 * Used after login, email verify, and email-change confirm.
 * Token stays in Set-Cookie. It is not returned in the JSON body for JS to store.
 */
export function setSessionCookie(
  response: NextResponse,
  token: string,
  maxAge?: number,
): void {
  response.cookies.set(JWT_COOKIE_NAME, token, sessionCookieOptions(maxAge))
}

/**
 * Clear the session cookie (logout or gateway 401 from the BFF proxy).
 * maxAge 0 tells the browser to drop the jwt cookie immediately.
 */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(JWT_COOKIE_NAME, '', sessionCookieOptions(0))
}
