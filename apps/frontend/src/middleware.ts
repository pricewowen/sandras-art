import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const JWT_COOKIE = 'jwt'

type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    let base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const pad = base64.length % 4
    if (pad) {
      base64 += '='.repeat(4 - pad)
    }
    const json = atob(base64)
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

function isJwtExpired(payload: Record<string, unknown> | null): boolean {
  if (!payload) return true
  const exp = payload.exp
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return true
  return exp * 1000 <= Date.now() + 5_000
}

function getRole(token: string | undefined): UserRole | null {
  if (!token) return null
  const payload = parseJwtPayload(token)
  if (!payload || isJwtExpired(payload)) return null
  const role = payload.role
  if (role === 'ADMIN' || role === 'CUSTOMER' || role === 'SUPER_ADMIN') {
    return role
  }
  return null
}

function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(JWT_COOKIE)?.value
  const role = getRole(token)

  const isAccount = pathname === '/account' || pathname.startsWith('/account/')
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')

  if (isAccount) {
    if (!role) {
      const url = request.nextUrl.clone()
      url.pathname = '/sign-in'
      url.search = ''
      return NextResponse.redirect(url)
    }
    if (isAdminRole(role)) {
      const url = request.nextUrl.clone()
      url.pathname = '/admin/commissions'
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
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
}
