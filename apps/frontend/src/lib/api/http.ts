// Shared HTTP plumbing for gateway calls. Every apps/frontend/src/lib/api/* module routes through here.
import { softFetch } from '@/lib/http/softFetch'

// Browser talks to the gateway only. Microservices sit behind :8082.
// NEXT_PUBLIC_API_URL overrides the default when deployed behind another host.
export const BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') ||
  'http://localhost:8082/api/v1'

// Soft HTTP: never throws. Down gateway becomes 503. Uses XHR in the browser so Next.js
// cannot open the runtime overlay on connection-refused TypeErrors from fetch.
// Every public catalog read and most mutations route through here.
export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  return softFetch(input, init)
}

// Empty or HTML error bodies from a down gateway must not throw during parse.
export async function readJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T
  } catch {
    return null
  }
}

/** 401 throws Unauthorized. Callers decide whether to clear session. 403 means wrong role or forbidden. */
export function throwIfAuthFailed(res: Response): void {
  if (res.status === 401) throw new Error('Unauthorized')
  if (res.status === 403) throw new Error('You do not have permission to do that.')
}

/** softFetch maps hung requests to 408. Keep that distinct from auth and validation errors. */
export function throwIfTimedOut(
  res: Response,
  json: { message?: string } | null | undefined,
): void {
  if (res.status === 408) {
    throw new Error(json?.message?.trim() || 'Request timed out. Try again.')
  }
}

/** 408 first, then other !ok becomes fallback (or API message when present). */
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

/** Soft-fail lists keep empty data. 408 gets timeout copy instead of Service unavailable. */
export function softFailUnavailableMessage(
  res: Response,
  json?: { message?: string } | null,
): string {
  if (res.status === 408) {
    return json?.message?.trim() || 'Request timed out. Try again.'
  }
  return 'Service unavailable'
}
