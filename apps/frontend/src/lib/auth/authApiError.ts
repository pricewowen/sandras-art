// Shared auth and 404 helpers for account, guest access, and admin detail pages.
// Works with Error messages thrown by lib/api after BFF then gateway then microservice hops.
import { clearJwtToken } from './auth'

/** Shared empty-state copy when a detail GET returns 404. Matches sanitizeApiMessage sentinel. */
export const NOT_FOUND_MESSAGE = 'Not found.'

/** True when throwIfAuthFailed mapped a 401 to Unauthorized. Internal helper only. */
function isUnauthorizedError(err: unknown): boolean {
  // Exact message from lib/api/http throwIfAuthFailed. Case-insensitive for safety.
  return err instanceof Error && /^unauthorized$/i.test(err.message)
}

/** True for API 404s. Matches short Not found or longer could not be found copy from api modules. */
export function isNotFoundError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const message = err.message.trim()
  // Exact short form used by several detail loaders and NOT_FOUND_MESSAGE.
  if (/^not found$/i.test(message)) return true
  // Longer gateway or service messages still count as a missing resource.
  return /could not be found/i.test(message)
}

/** True for API 403s. Matches throwIfAuthFailed permission copy and claim lock messages. */
export function isForbiddenError(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  const message = err.message.trim()
  // Exact phrase from throwIfAuthFailed on status 403.
  if (/^you do not have permission to do that\.?$/i.test(message)) return true
  // Claim view/update lock copy from commission-service and order-service.
  return /^assigned to\b/i.test(message)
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
  // Non-401 errors fall through to the caller's normal catch path.
  if (!isUnauthorizedError(err)) return false
  if (options.clearSession) {
    // clearJwtToken posts to /api/auth/logout. Middleware and hooks then see signed out.
    clearJwtToken()
    options.onCleared?.()
  }
  // true means the caller should not also show a generic toast for this error.
  return true
}

