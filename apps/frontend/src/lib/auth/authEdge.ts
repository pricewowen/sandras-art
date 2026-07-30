/**
 * Pure JWT helpers safe for Edge middleware (no window or document).
 * Used by middleware for role gates and by browser auth.ts for role helpers.
 * Signature check still happens on the gateway. Edge only peeks at claims.
 * Live enabled checks still go through GET /api/auth/session then gateway /auth/me.
 */

// Roles issued by auth-service and stored in the JWT role claim.
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

// Decodes the middle JWT segment only. Signature is verified later by the gateway.
function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    // Middle segment only. Header and signature are ignored for role routing.
    const payload = token.split('.')[1]
    if (!payload) return null
    // JWT uses URL-safe base64. Convert back before atob can decode it.
    let base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const pad = base64.length % 4
    if (pad) {
      // atob needs standard base64 padding length.
      base64 += '='.repeat(4 - pad)
    }
    const json = atob(base64)
    // Parsed object holds role, sub, exp, and other auth-service claims.
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    // Malformed token. Middleware treats this like signed out.
    return null
  }
}

function normalizeRole(value: unknown): UserRole | null {
  // Reject anything outside the three roles auth-service issues.
  if (value === 'ADMIN' || value === 'CUSTOMER' || value === 'SUPER_ADMIN') {
    return value
  }
  return null
}

// Treat missing exp as expired. Five-second skew avoids an edge race near expiry.
function isJwtExpired(payload: Record<string, unknown> | null): boolean {
  if (!payload) return true
  const exp = payload.exp
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return true
  // exp is seconds since epoch. Compare in milliseconds with a small skew.
  // Skew means a nearly expired cookie is treated as signed out before the gateway rejects it.
  return exp * 1000 <= Date.now() + 5_000
}

/**
 * Role claim from a JWT string, or null when missing, expired, or invalid.
 * Middleware uses this for /account and /admin redirects before the page renders.
 * Live session recheck still goes through GET /api/auth/session and gateway /auth/me.
 */
export function getRoleFromToken(token: string | undefined | null): UserRole | null {
  if (!token) return null
  const payload = parseJwtPayload(token)
  if (!payload || isJwtExpired(payload)) return null
  // role claim is set by auth-service JwtTokenService on login and register.
  return normalizeRole(payload.role)
}

/** ADMIN and SUPER_ADMIN unlock the desk (/admin/** middleware). */
export function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

/** SUPER_ADMIN alone can manage other admin users and Studio settings. */
export function isSuperAdminRole(role: UserRole | null): boolean {
  return role === 'SUPER_ADMIN'
}

