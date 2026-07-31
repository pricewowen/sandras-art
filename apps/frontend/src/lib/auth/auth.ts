// Browser-side auth helpers. The JWT lives in an HttpOnly cookie set by /api/auth/* bridges.
// Role and email for UI come from GET /api/auth/session. Never read document.cookie for the token.
import {
  isAdminRole,
  isSuperAdminRole,
  type UserRole,
} from './authEdge'

export type { UserRole }
export { isAdminRole, isSuperAdminRole }

// Post-login redirects depend on the role from the session or login bridge response.
export const ADMIN_POST_LOGIN_PATH = '/admin/dashboard'
// Customers land on the public home after sign-in. Account settings is a separate nav choice.
const CUSTOMER_POST_LOGIN_PATH = '/'
// Intentional sign-out (and AuthGate soft-fail) always return to the public home.
export const POST_LOGOUT_PATH = '/'
export const CUSTOMER_ACCOUNT_SETTINGS_PATH = '/account'
export const ADMIN_ACCOUNT_SETTINGS_PATH = '/admin/account'

// Shape returned by fetchAuthSession and mirrored by GET /api/auth/session JSON.
export type AuthSession = {
  authenticated: boolean
  role: UserRole | null
  email: string | null
  firstName: string | null
  lastName: string | null
}

// Soft-fail default when the browser call fails or there is no cookie.
// Matches signed-out UI so nav and gates do not throw on a network blip.
const emptySession: AuthSession = {
  authenticated: false,
  role: null,
  email: null,
  firstName: null,
  lastName: null,
}

// Hooks listen for this after login, logout, or session clear so nav updates without a full reload.
export function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'))
  }
}

// Picks the landing path after a successful sign-in based on the role claim.
export function getPostLoginPath(role: UserRole | null): string {
  if (role === 'CUSTOMER') return CUSTOMER_POST_LOGIN_PATH
  if (isAdminRole(role)) return ADMIN_POST_LOGIN_PATH
  // Unknown or missing role. Stay on the public home rather than guessing a desk.
  return '/'
}

/**
 * Fetch live session from the BFF.
 * Browser calls same-origin /api/auth/session with credentials.
 * That route reads the HttpOnly jwt cookie, then calls gateway /auth/me.
 * Middleware only decodes the cookie on Edge. This is the live recheck.
 */
export async function fetchAuthSession(): Promise<AuthSession> {
  // RSC and other server contexts have no window. Callers should use the session route directly there.
  if (typeof window === 'undefined') return emptySession
  try {
    const res = await fetch('/api/auth/session', {
      // Include cookies so the BFF can read the HttpOnly jwt cookie.
      credentials: 'include',
      // Never cache auth. Role and enabled status must stay current.
      cache: 'no-store',
    })
    // Soft-fail. Non-OK becomes signed out rather than throwing into the UI shell.
    if (!res.ok) return emptySession
    const data = (await res.json()) as Partial<AuthSession>
    return {
      authenticated: Boolean(data.authenticated),
      role: (data.role as UserRole | null) ?? null,
      email: data.email ?? null,
      firstName: data.firstName ?? null,
      lastName: data.lastName ?? null,
    }
  } catch {
    // Network blip. Treat as signed out for UI gates without throwing.
    return emptySession
  }
}

/**
 * Clear the HttpOnly session via the BFF logout route.
 * Goes to POST /api/auth/logout, which clears the jwt cookie. No gateway revoke today.
 */
export async function logoutSession(): Promise<void> {
  if (typeof window === 'undefined') return
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    })
  } catch {
    // Still notify UI so gates redirect even if the network blips.
  }
  // Always fire so Header and AuthProvider refresh even when logout POST failed.
  notifyAuthChange()
}

/**
 * Sign out helper kept for older call sites that used clearJwtToken.
 * Does not read or write document.cookie. Fire-and-forget logoutSession, then notify listeners.
 */
export function clearJwtToken(): void {
  // Fire-and-forget. handleUnauthorizedError and logout buttons do not await this.
  void logoutSession()
}

