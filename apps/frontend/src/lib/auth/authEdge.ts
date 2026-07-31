/**
 * Pure JWT helpers safe for Edge middleware (no window or document).
 * Middleware verifies HMAC (HS256/384/512) with JWT_SECRET before /account and /admin redirects.
 * Live enabled checks still go through GET /api/auth/session then gateway /auth/me.
 * Gateway still verifies Bearer on every authenticated API call.
 */
import { jwtVerify } from 'jose'

// Roles issued by auth-service and stored in the JWT role claim.
export type UserRole = 'ADMIN' | 'CUSTOMER' | 'SUPER_ADMIN'

function normalizeRole(value: unknown): UserRole | null {
  // Reject anything outside the three roles auth-service issues.
  if (value === 'ADMIN' || value === 'CUSTOMER' || value === 'SUPER_ADMIN') {
    return value
  }
  return null
}

// Decode the middle JWT segment only. Used for cheap expiry peeks outside middleware.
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

// Treat missing exp as expired. Five-second skew avoids an edge race near expiry.
function isJwtExpired(payload: Record<string, unknown> | null): boolean {
  if (!payload) return true
  const exp = payload.exp
  if (typeof exp !== 'number' || !Number.isFinite(exp)) return true
  return exp * 1000 <= Date.now() + 5_000
}

/**
 * Decode-only role peek (no HMAC). Prefer getRoleFromVerifiedToken on Edge gates.
 * Session route may use this before calling gateway /auth/me.
 */
export function getRoleFromToken(token: string | undefined | null): UserRole | null {
  if (!token) return null
  const payload = parseJwtPayload(token)
  if (!payload || isJwtExpired(payload)) return null
  return normalizeRole(payload.role)
}

/**
 * HMAC-verified role for Edge middleware routing (HS256, HS384, or HS512).
 * Same JWT_SECRET as auth-service (app.jwt.secret). Missing secret or bad signature becomes null.
 * Allow all three HMAC algs: jjwt pickAlg follows key byte length (61-char secrets sign as HS384).
 */
export async function getRoleFromVerifiedToken(
  token: string | undefined | null,
): Promise<UserRole | null> {
  if (!token) return null
  const secret = process.env.JWT_SECRET?.trim()
  // Fail closed on protected routes when the frontend secret is not configured.
  if (!secret) return null

  try {
    const key = new TextEncoder().encode(secret)
    const { payload } = await jwtVerify(token, key, {
      // Match jjwt Keys.hmacShaKeyFor pickAlg (HS256/384/512 by secret length).
      algorithms: ['HS256', 'HS384', 'HS512'],
      // Match the decode-only skew so nearly expired cookies redirect to sign-in early.
      clockTolerance: 5,
    })
    return normalizeRole(payload.role)
  } catch {
    // Tampered, expired, or wrong algorithm. Treat like signed out.
    return null
  }
}

/** ADMIN and SUPER_ADMIN unlock the desk (/admin tree via middleware). */
export function isAdminRole(role: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

/** SUPER_ADMIN alone can manage other admin users and Studio settings. */
export function isSuperAdminRole(role: UserRole | null): boolean {
  return role === 'SUPER_ADMIN'
}
