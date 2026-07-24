/** Pure JWT helpers safe for Edge middleware (no window/document). */

export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

export function parseJwtPayload(token: string): Record<string, unknown> | null {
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

export function normalizeRole(value: unknown): UserRole | null {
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
  // Small skew so near-expiry tokens are treated as expired.
  return exp * 1000 <= Date.now() + 5_000
}

/** Role claim from a JWT string, or null when missing/expired/invalid. */
export function getRoleFromToken(token: string | undefined | null): UserRole | null {
  if (!token) return null
  const payload = parseJwtPayload(token)
  if (!payload || isJwtExpired(payload)) return null
  return normalizeRole(payload.role)
}
