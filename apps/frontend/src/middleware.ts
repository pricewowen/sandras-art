import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import {
  getRoleFromToken,
  isAdminRole,
  isSuperAdminRole,
} from '@/lib/authEdge'

// Sole route gate for /account and /admin. Client layouts no longer duplicate role redirects.
const JWT_COOKIE = 'jwt'

/** Staff home after login / account bounce — keep in sync with auth.ADMIN_POST_LOGIN_PATH. */
const ADMIN_HOME = '/admin/dashboard'

/**
 * Edge gate for /account and /admin only.
 * Reads the jwt cookie role claim, then redirects before the page renders.
 * Does not call the gateway. API role checks still happen on each Bearer request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(JWT_COOKIE)?.value
  const role = getRoleFromToken(token)

  const isAccount = pathname === '/account' || pathname.startsWith('/account/')
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  const isSuperAdminOnly =
    pathname === '/admin/users/new'
    || pathname.startsWith('/admin/users/admin/')

  if (isAccount) {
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
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  if (isAdmin) {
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

  return NextResponse.next()
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
}
