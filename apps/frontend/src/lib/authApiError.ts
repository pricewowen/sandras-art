import { clearJwtToken } from '@/lib/auth'

/** True when api.ts throwIfAuthFailed mapped a 401 to Unauthorized. Not exported: internal helper only. */
function isUnauthorizedError(err: unknown): boolean {
  // Exact Unauthorized message from api.ts, case-insensitive.
  return err instanceof Error && /^unauthorized$/i.test(err.message)
}

/** True for API 404s. Matches short or long could not be found copy from api.ts. */
export function isNotFoundError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const message = err.message.trim()
  // Short Not found from older callers.
  if (/^not found$/i.test(message)) return true
  // Current api.ts 404 copy includes could not be found.
  return /could not be found/i.test(message)
}

/**
 * Handle Unauthorized from API calls.
 * Admin desk: clearSession true (expired JWT).
 * Account customer pages: clearSession false so a resource 401 does not wipe login.
 * Returns true when the error was Unauthorized.
 */
export function handleUnauthorizedError(
  err: unknown,
  options: {
    // Admin desk clears the jwt cookie. Account pages often keep the session.
    clearSession: boolean
    // Optional UI callback after the cookie is cleared (redirect, toast, and so on).
    onCleared?: () => void
  },
): boolean {
  if (!isUnauthorizedError(err)) return false
  if (options.clearSession) {
    // Drop the jwt cookie so middleware and hooks see signed out.
    clearJwtToken()
    options.onCleared?.()
  }
  return true
}
