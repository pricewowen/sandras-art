import 'server-only'

import { DEFAULT_GATEWAY } from '@/lib/api/apiBaseDefaults'

/**
 * Server-only gateway URL for the HttpOnly BFF and RSC fetches.
 * Route Handlers and server components call the gateway via INTERNAL_API_URL.
 * Never point this at the Next app itself (no loopback into /api/v1).
 * Browser BASE is resolved in lib/api/http.ts as same-origin /api/v1.
 */

/** Absolute gateway URL for server-side fetches (RSC, BFF proxy upstream). */
export function getInternalApiBase(): string {
  // Strip trailing slash so callers can append /auth/login safely.
  const internal = process.env.INTERNAL_API_URL?.replace(/\/$/, '')
  if (internal) return internal
  // Local default is the Spring gateway on :8082 under /api/v1.
  return DEFAULT_GATEWAY
}

// Cookie name shared by auth bridges, BFF proxy, middleware, and session route.
export const JWT_COOKIE_NAME = 'jwt'

/** Matches auth-service JWT lifetime (24h). Used when Remember me sets maxAge. */
export const JWT_MAX_AGE_SECONDS = 60 * 60 * 24
