const JWT_COOKIE = 'jwt'
const JWT_PREFIX = `${JWT_COOKIE}=`

export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

export const ADMIN_POST_LOGIN_PATH = '/admin/commissions'
export const CUSTOMER_POST_LOGIN_PATH = '/account'

/** Matches auth-service JWT lifetime (24h). */
export const JWT_MAX_AGE_DEFAULT = 60 * 60 * 24

/** Long-lived cookie when "Remember me" is checked. */
export const JWT_MAX_AGE_REMEMBER = 60 * 60 * 24 * 30

function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'))
  }
}

export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

function normalizeRole(value: unknown): UserRole | null {
  if (value === 'ADMIN' || value === 'CUSTOMER' || value === 'SUPER_ADMIN') {
    return value
  }
  return null
}

export function getUserRole(token?: string | null): UserRole | null {
  const jwt = token ?? getJwtToken()
  if (!jwt) return null

  const payload = parseJwtPayload(jwt)
  const role = normalizeRole(payload?.role)
  if (role) return role

  // Legacy admin tokens issued before the role claim — treat as admin until re-login.
  return 'ADMIN'
}

export function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export function getPostLoginPath(role: UserRole | null): string {
  if (role === 'CUSTOMER') return CUSTOMER_POST_LOGIN_PATH
  if (isAdminRole(role)) return ADMIN_POST_LOGIN_PATH
  return '/'
}

export function getJwtToken(): string | null {
  if (typeof document === 'undefined') return null

  const cookie = document.cookie
    .split('; ')
    .find((row) => row.startsWith(JWT_PREFIX))

  if (!cookie) return null

  const value = cookie.slice(JWT_PREFIX.length)
  if (!value) return null

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function isAuthenticated(): boolean {
  return getJwtToken() !== null
}

export function setJwtToken(token: string, remember = false): void {
  const maxAge = remember ? JWT_MAX_AGE_REMEMBER : JWT_MAX_AGE_DEFAULT
  document.cookie = `${JWT_COOKIE}=${encodeURIComponent(token)}; path=/; SameSite=Lax; max-age=${maxAge}`
  notifyAuthChange()
}

export function clearJwtToken(): void {
  document.cookie = `${JWT_COOKIE}=; path=/; max-age=0`
  notifyAuthChange()
}
