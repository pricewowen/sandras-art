// Shared HTTP plumbing for API calls. Browser uses same-origin BFF. RSC uses gateway :8082.
import { softFetch } from '@/lib/http/softFetch'
import { DEFAULT_CLIENT_BFF, DEFAULT_GATEWAY } from './apiBaseDefaults'

/**
 * Dual BASE: server uses INTERNAL_API_URL (direct gateway). Browser uses /api/v1 BFF.
 * Evaluated per runtime so RSC never loopbacks into Next Route Handlers.
 */
function resolveApiBase(): string {
  // Server (RSC, Route Handlers): talk to gateway :8082, not the public BFF path.
  if (typeof window === 'undefined') {
    return process.env.INTERNAL_API_URL?.replace(/\/$/, '') || DEFAULT_GATEWAY
  }
  // Browser: relative /api/v1 so cookies stay same-origin. Never put the JWT in JS.
  const pub = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '')
  if (pub?.startsWith('/')) return pub
  return DEFAULT_CLIENT_BFF
}

// Resolved once per module load. Browser BASE is /api/v1. Server BASE is gateway :8082/api/v1.
export const BASE = resolveApiBase()

// Soft HTTP: never throws. Down gateway becomes 503. Timeouts become 408.
// Browser sends credentials so the BFF can read the HttpOnly jwt cookie.
// The browser never reads document.cookie for the token and never attaches a Bearer header itself.
export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const isBrowser = typeof window !== 'undefined'
  return softFetch(input, {
    ...init,
    // include on the client so Next BFF Route Handlers receive the session cookie.
    credentials: init?.credentials ?? (isBrowser ? 'include' : 'omit'),
  })
}

// Empty or HTML error bodies from a down gateway must not throw during parse.
export async function readJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T
  } catch {
    return null
  }
}

// 401 throws Unauthorized. Callers decide whether to clear session. 403 means wrong role or forbidden.
export function throwIfAuthFailed(res: Response): void {
  if (res.status === 401) throw new Error('Unauthorized')
  if (res.status === 403) throw new Error('You do not have permission to do that.')
}

// softFetch maps hung requests to 408. Keep that distinct from auth and validation errors.
export function throwIfTimedOut(
  res: Response,
  json: { message?: string } | null | undefined,
): void {
  if (res.status === 408) {
    throw new Error(json?.message?.trim() || 'Request timed out. Try again.')
  }
}

// 408 first, then other !ok becomes fallback (or API message when present).
// Mutations and detail reads use this. Soft-fail list readers skip it on purpose.
export function throwIfHttpFailed(
  res: Response,
  json: { message?: string } | null | undefined,
  fallback: string,
): void {
  throwIfTimedOut(res, json)
  if (!res.ok) {
    throw new Error(json?.message?.trim() || fallback)
  }
}

// Soft-fail lists keep empty data. 408 gets timeout copy instead of Service unavailable.
export function softFailUnavailableMessage(
  res: Response,
  json?: { message?: string } | null,
): string {
  if (res.status === 408) {
    return json?.message?.trim() || 'Request timed out. Try again.'
  }
  return 'Service unavailable'
}
