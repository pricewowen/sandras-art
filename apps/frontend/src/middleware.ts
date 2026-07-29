import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import {
  getRoleFromToken,
  isAdminRole,
  isSuperAdminRole,
} from '@/lib/authEdge'

// Sole route gate for /account and /admin. Client layouts no longer duplicate role redirects.
const JWT_COOKIE = 'jwt'

/** Staff home after login / account bounce. Keep in sync with auth.ADMIN_POST_LOGIN_PATH. */
const ADMIN_HOME = '/admin/dashboard'

/**
 * Edge gate for /account and /admin only.
 * Reads the jwt cookie role claim, then redirects before the page renders.
 * Does not call the gateway. API role checks still happen on each Bearer request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  // jwt cookie is set by login pages via setJwtToken. No second auth store is checked here.
  const token = request.cookies.get(JWT_COOKIE)?.value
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
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (isAdminRole(role)) {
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
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (!isAdminRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = '/account'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (isSuperAdminOnly && !isSuperAdminRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = ADMIN_HOME
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  // Role matched the route. Page render continues. API calls still send Bearer for server checks.
  return NextResponse.next()
}

export const config = {
  // Only /account and /admin trees are gated. Public shop, commission, and guest token pages skip middleware.
  matcher: ['/account/:path*', '/admin/:path*'],
}
