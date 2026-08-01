// Sole Node route gate for /account and /admin (Next.js 16 proxy).
// Reads the HttpOnly jwt cookie and peeks the role claim for redirects only.
// This is a UX gate — not cryptographic auth. Do not require frontend JWT_SECRET here:
// a missing/mismatched App Setting previously bounced signed-in users to /sign-in while
// login + /api/auth/session still worked (auth-service signs; session uses decode + /auth/me).
// Real enforcement: gateway Bearer verify, AuthGate live session, and BFF 401 cookie clear.
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import {
  getRoleFromToken,
  isAdminRole,
  isSuperAdminRole,
} from '@/lib/auth'

// Must match lib/server/apiBase JWT_COOKIE_NAME. Keep local to avoid pulling server-only modules.
const JWT_COOKIE = 'jwt'

/** Staff home after login or account bounce. Keep in sync with auth.ADMIN_POST_LOGIN_PATH. */
const ADMIN_HOME = '/admin/dashboard'

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  // HttpOnly jwt cookie is set by /api/auth/* bridges. Proxy can still read it on Node.
  const raw = request.cookies.get(JWT_COOKIE)?.value
  let token = raw
  if (raw) {
    try {
      // Legacy percent-encoded cookie values from older clients.
      token = decodeURIComponent(raw)
    } catch {
      // Keep the raw value when decode fails. Role peek treats junk as signed out.
      token = raw
    }
  }
  // Decode-only role for redirects (same peek as /api/auth/session before /auth/me).
  // Expired or malformed cookies still look signed out.
  const role = getRoleFromToken(token)

  const isAccount = pathname === '/account' || pathname.startsWith('/account/')
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  // Staff user management and Studio settings are SUPER_ADMIN only. Other admins stay on the desk.
  const isSuperAdminOnly =
    pathname === '/admin/settings'
    || pathname.startsWith('/admin/settings/')
    || pathname === '/admin/users/new'
    || pathname.startsWith('/admin/users/admin/')

  if (isAccount) {
    // Customer account area. Staff are sent to the desk instead of seeing customer pages.
    if (!role) {
      // Missing, expired, or invalid jwt. Sign-in, then customer returns here after login.
      // Clearing search avoids carrying desk query params onto the sign-in page.
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (isAdminRole(role)) {
      // Staff must not use /account. Desk home matches ADMIN_POST_LOGIN_PATH.
      const url = request.nextUrl.clone()
      url.pathname = ADMIN_HOME
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (role !== 'CUSTOMER') {
      // Unknown role claim. Treat like signed out rather than showing account UI.
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  if (isAdmin) {
    // Admin desk. Customers are sent to account. Missing jwt goes to sign in.
    if (!role) {
      // No usable verified role. Sign-in before any desk page renders.
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (!isAdminRole(role)) {
      // CUSTOMER (or other non-staff) on /admin. Bounce to customer account.
      const url = request.nextUrl.clone()
      url.pathname = '/account'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (isSuperAdminOnly && !isSuperAdminRole(role)) {
      // Regular ADMIN cannot open settings or admin-user CRUD. Bounce to the desk home.
      const url = request.nextUrl.clone()
      url.pathname = ADMIN_HOME
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  // Role matched the route. Page render continues. Authenticated API calls go through the BFF.
  return NextResponse.next()
}

export const config = {
  // Only /account and /admin trees are gated. Public shop, commission, and guest token pages skip proxy.
  matcher: ['/account/:path*', '/admin/:path*'],
}
