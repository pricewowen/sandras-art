// Shared auth and 404 helpers for account, guest access, and admin detail pages.
import { clearJwtToken } from './auth'

/** Shared empty-state copy when a detail GET returns 404. */
export const NOT_FOUND_MESSAGE = 'Not found.'

/** True when throwIfAuthFailed mapped a 401 to Unauthorized. Internal helper only. */
function isUnauthorizedError(err: unknown): boolean {
  return err instanceof Error && /^unauthorized$/i.test(err.message)
}

/** True for API 404s. Matches short Not found or longer could not be found copy from api modules. */
export function isNotFoundError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const message = err.message.trim()
  // Exact short form used by several detail loaders.
  if (/^not found$/i.test(message)) return true
  // Longer gateway or service messages still count as a missing resource.
  return /could not be found/i.test(message)
}


/**
 * Handle Unauthorized from API calls.
 * Admin desk: clearSession true when the JWT is expired or revoked at the gateway.
 * Account customer pages: clearSession false so a resource 401 does not wipe login.
 * Returns true when the error was Unauthorized so callers can stop further handling.
 */
export function handleUnauthorizedError(
  err: unknown,
  options: {
    // Admin desk clears the HttpOnly jwt cookie via BFF logout. Account pages often keep the session.
    clearSession: boolean
    // Optional UI callback after the cookie is cleared (redirect, toast, and so on).
    onCleared?: () => void
  },
): boolean {
  if (!isUnauthorizedError(err)) return false
  if (options.clearSession) {
    // clearJwtToken posts to /api/auth/logout. Middleware and hooks then see signed out.
    clearJwtToken()
    options.onCleared?.()
  }
  return true
}
