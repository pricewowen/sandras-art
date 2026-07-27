import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

import { getRoleFromToken, type UserRole } from '@/lib/authEdge'

// Same cookie name the browser and auth helpers use for the gateway JWT.
const JWT_COOKIE = 'jwt'

// ADMIN and SUPER_ADMIN both unlock the desk. CUSTOMER does not.
function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

/**
 * Edge gate for /account and /admin only.
 * Reads the jwt cookie role claim, then redirects before the page renders.
 * Does not call the gateway. API role checks still happen on each Bearer request.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(JWT_COOKIE)?.value
  // Edge-safe decode. Signature is still enforced later by the gateway.
  const role = getRoleFromToken(token)

  const isAccount = pathname === '/account' || pathname.startsWith('/account/')
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAccount) {
    // Signed out visitors go to sign-in. Query string is cleared on the redirect.
    if (!role) {
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    // Staff land on the commissions desk instead of the customer account area.
    if (isAdminRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/commissions'
      url.search = ''
      return NextResponse.redirect(url)
    }
    // Any non-customer role is treated as unauthorized for /account.
    if (role !== 'CUSTOMER') {
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  if (isAdmin) {
    // Signed out visitors go to sign-in before any desk UI loads.
    if (!role) {
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    // Customers (and unknown roles) bounce to the customer account home.
    if (!isAdminRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = '/account'
      url.search = ''
      return NextResponse.redirect(url)
    }
  }

  // Matched path is allowed for this role. Continue to the route handler.
  return NextResponse.next()
}

// Only account and admin trees run through this gate. Public pages skip it.
export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
}
