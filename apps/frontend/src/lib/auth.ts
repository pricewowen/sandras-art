// Browser-side session storage for the auth-service JWT.
// The token is read here and sent as Bearer on gateway calls from api.ts.
const JWT_COOKIE = 'jwt'
const JWT_PREFIX = `${JWT_COOKIE}=`

export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

// Post-login redirects depend on the role claim inside the jwt payload.
export const ADMIN_POST_LOGIN_PATH = '/admin/dashboard'
export const CUSTOMER_POST_LOGIN_PATH = '/account'
export const ADMIN_ACCOUNT_SETTINGS_PATH = '/admin/account'

/** Matches auth-service JWT lifetime (24h). Cookie must not outlive the token. */
const JWT_MAX_AGE_DEFAULT = 60 * 60 * 24

/** Remember-me still uses the same JWT lifetime. Longer cookie alone cannot keep API auth. */
const JWT_MAX_AGE_REMEMBER = JWT_MAX_AGE_DEFAULT

// Hooks listen for this event after setJwtToken or clearJwtToken so nav updates without reload.
function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'))
  }
}

function parseJwtPayload(token: string): Record<string, unknown> | null {
  // Middle JWT segment becomes the role claim payload used by gates and redirects.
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

function normalizeRole(value: unknown): UserRole | null {
  // Gateway and auth-service use the same three role strings in the JWT.
  if (value === 'ADMIN' || value === 'CUSTOMER' || value === 'SUPER_ADMIN') {
    return value
  }
  return null
}

function isJwtExpired(payload: Record<string, unknown> | null): boolean {
  if (!payload) return true
  const exp = payload.exp
  // Fail closed: tokens without a usable exp must not keep the UI signed in.
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return true
  // Small skew so near-expiry tokens are treated as expired.
  return exp * 1000 <= Date.now() + 5_000
}

export function getUserRole(token?: string | null): UserRole | null {
  const jwt = token ?? getJwtToken()
  if (!jwt) return null

  const payload = parseJwtPayload(jwt)
  if (!payload || isJwtExpired(payload)) return null
  // role gates admin routes. API calls still send the full jwt as Bearer.
  return normalizeRole(payload.role)
}

/** Email subject from the current JWT, or null when signed out / unreadable. */
export function getJwtEmail(token?: string | null): string | null {
  const jwt = token ?? getJwtToken()
  if (!jwt) return null

  const payload = parseJwtPayload(jwt)
  if (!payload || isJwtExpired(payload)) return null

  const subject = payload.sub
  if (typeof subject === 'string' && subject.trim()) return subject.trim()

  const email = payload.email
  if (typeof email === 'string' && email.trim()) return email.trim()

  return null
}

export function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export function isSuperAdminRole(role: UserRole | null): boolean {
  return role === 'SUPER_ADMIN'
}

export function getPostLoginPath(role: UserRole | null): string {
  if (role === 'CUSTOMER') return CUSTOMER_POST_LOGIN_PATH
  if (isAdminRole(role)) return ADMIN_POST_LOGIN_PATH
  return '/'
}

export function getJwtToken(): string | null {
  // Browser cookie is the only session source for API calls and auth gates.
  if (typeof document === 'undefined') return null

  const cookie = document.cookie
    .split('; ')
    .find((row) => row.startsWith(JWT_PREFIX))

  if (!cookie) return null

  const value = cookie.slice(JWT_PREFIX.length)
  if (!value) return null

  let token: string
  try {
    token = decodeURIComponent(value)
  } catch {
    token = value
  }

  const payload = parseJwtPayload(token)
  if (isJwtExpired(payload)) {
    // Remember-me can outlive the JWT. Drop the cookie so UI matches API auth.
    clearJwtToken()
    return null
  }

  return token
}

export function setJwtToken(token: string, remember = false): void {
  const maxAge = remember ? JWT_MAX_AGE_REMEMBER : JWT_MAX_AGE_DEFAULT
  // SameSite=Lax keeps the jwt on this origin only. Gateway reads Bearer, not this cookie.
  document.cookie = `${JWT_COOKIE}=${encodeURIComponent(token)}; path=/; SameSite=Lax; max-age=${maxAge}`
  // Cookie write fires auth-change so hooks refresh without a full reload.
  notifyAuthChange()
}

export function clearJwtToken(): void {
  // max-age=0 removes the session cookie on sign-out and expired reads.
  document.cookie = `${JWT_COOKIE}=; path=/; max-age=0`
  notifyAuthChange()
}
