/** Pure JWT helpers safe for Edge middleware (no window/document). */
// Used by middleware and browser auth.ts. Signature check still happens on the gateway.

// Roles issued by auth-service and stored in the JWT role claim.
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

// Decodes the middle JWT segment only. Signature is verified later by the gateway.
export function parseJwtPayload(token: string): Record<string, unknown> | null {
  try {
    // header.payload.signature. We only need the payload for UI role and expiry checks.
    const payload = token.split('.')[1]
    if (!payload) return null
    // JWT uses URL-safe base64. Convert to standard base64 before atob.
    let base64 = payload.replace(/-/g, '+').replace(/_/g, '/')
    const pad = base64.length % 4
    if (pad) {
      // atob needs padding length to be a multiple of 4.
      base64 += '='.repeat(4 - pad)
    }
    const json = atob(base64)
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    // Corrupt tokens become null so callers treat the user as signed out.
    return null
  }
}

// Unknown role strings are ignored so a bad claim cannot unlock admin UI.
// Not exported: only used internally by getRoleFromToken below.
function normalizeRole(value: unknown): UserRole | null {
  if (value === 'ADMIN' || value === 'CUSTOMER' || value === 'SUPER_ADMIN') {
    return value
  }
  return null
}

export function isJwtExpired(payload: Record<string, unknown> | null): boolean {
  if (!payload) return true
  const exp = payload.exp
  // Fail closed: tokens without a usable exp must not keep the UI signed in.
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return true
  // Small skew so near-expiry tokens are treated as expired before the gateway rejects them.
  return exp * 1000 <= Date.now() + 5_000
}

/** Role claim from a JWT string, or null when missing/expired/invalid. */
export function getRoleFromToken(token: string | undefined | null): UserRole | null {
  if (!token) return null
  const payload = parseJwtPayload(token)
  // Expired or unreadable payloads become signed out for middleware and browser gates.
  if (!payload || isJwtExpired(payload)) return null
  // role claim is set by auth-service when the JWT is issued.
  return normalizeRole(payload.role)
}
