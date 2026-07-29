// Browser-side session storage for the auth-service JWT.
// The token is read here and sent as Bearer on gateway calls from api.ts.
import {
  getRoleFromToken,
  isAdminRole,
  isJwtExpired,
  isSuperAdminRole,
  parseJwtPayload,
  type UserRole,
} from '@/lib/authEdge'

// Re-export so UI modules can import role types from one auth helper.
export type { UserRole }
export { isAdminRole, isSuperAdminRole }

// Cookie name shared with middleware and setJwtToken writes.
const JWT_COOKIE = 'jwt'
const JWT_PREFIX = `${JWT_COOKIE}=`

// Post-login redirects depend on the role claim inside the jwt payload.
export const ADMIN_POST_LOGIN_PATH = '/admin/dashboard'
// Customers land on the public home after sign-in (not account settings).
export const CUSTOMER_POST_LOGIN_PATH = '/'
// Customer account settings deep link (email confirm, account menu icon).
export const CUSTOMER_ACCOUNT_SETTINGS_PATH = '/account'
export const ADMIN_ACCOUNT_SETTINGS_PATH = '/admin/account'

/** Matches auth-service JWT lifetime (24h). Cookie must not outlive the token. */
const JWT_MAX_AGE_DEFAULT = 60 * 60 * 24

/** Remember-me still uses the same JWT lifetime. Longer cookie alone cannot keep API auth. */
const JWT_MAX_AGE_REMEMBER = JWT_MAX_AGE_DEFAULT

// Hooks listen for this event after setJwtToken or clearJwtToken so nav updates without reload.
function notifyAuthChange() {
  // Server render has no window. Skip so RSC imports stay safe.
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'))
  }
}

// Resolves role from an explicit token or the current jwt cookie.
export function getUserRole(token?: string | null): UserRole | null {
  const jwt = token ?? getJwtToken()
  if (!jwt) return null
  // Role claim comes from authEdge helpers that also work in middleware.
  return getRoleFromToken(jwt)
}

/** Email subject from the current JWT, or null when signed out / unreadable. */
export function getJwtEmail(token?: string | null): string | null {
  const jwt = token ?? getJwtToken()
  if (!jwt) return null

  const payload = parseJwtPayload(jwt)
  // Expired payloads are treated as signed out so UI matches API auth.
  if (!payload || isJwtExpired(payload)) return null

  // auth-service usually puts the email in sub.
  const subject = payload.sub
  if (typeof subject === 'string' && subject.trim()) return subject.trim()

  // Fallback when older tokens used a dedicated email claim.
  const email = payload.email
  if (typeof email === 'string' && email.trim()) return email.trim()

  return null
}

// ADMIN and SUPER_ADMIN both unlock staff routes. See authEdge.isAdminRole.
// SUPER_ADMIN alone can manage other admin users. See authEdge.isSuperAdminRole.

// Login success then role claim then this path for the next navigation.
export function getPostLoginPath(role: UserRole | null): string {
  if (role === 'CUSTOMER') return CUSTOMER_POST_LOGIN_PATH
  if (isAdminRole(role)) return ADMIN_POST_LOGIN_PATH
  // Unknown or missing role falls back to the public home page.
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
    // Cookie writes use encodeURIComponent. Decode so Bearer headers stay clean.
    token = decodeURIComponent(value)
  } catch {
    // Malformed percent-encoding still tries the raw cookie value.
    token = value
  }

  const payload = parseJwtPayload(token)
  if (isJwtExpired(payload)) {
    // Remember-me can outlive the JWT. Drop the cookie so UI matches API auth.
    clearJwtToken()
    return null
  }

  // Callers in api.ts attach this string as Authorization Bearer to gateway :8082.
  return token
}

export function setJwtToken(token: string, remember = false): void {
  // remember only picks max-age. Lifetime still matches auth-service JWT expiry.
  const maxAge = remember ? JWT_MAX_AGE_REMEMBER : JWT_MAX_AGE_DEFAULT
  // SameSite=Lax keeps the jwt on this origin only. Gateway reads Bearer, not this cookie.
  // The cookie jar is shared across tabs and Incognito windows in the same browser session.
  // That is normal first-party cookie behavior, not cross-profile sync.
  document.cookie = `${JWT_COOKIE}=${encodeURIComponent(token)}; path=/; SameSite=Lax; max-age=${maxAge}`
  // Cookie write fires auth-change so hooks refresh without a full reload.
  notifyAuthChange()
}

export function clearJwtToken(): void {
  // max-age=0 removes the session cookie on sign-out and expired reads.
  document.cookie = `${JWT_COOKIE}=; path=/; max-age=0`
  notifyAuthChange()
}
