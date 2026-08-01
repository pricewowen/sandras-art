// Map API and Error messages to visitor- and admin-safe copy.
// Raw gateway, Spring, and network strings must not reach the UI as-is.
// Internal sentinels (Unauthorized, Not found.) stay intact for auth and 404 handlers.
// userFacingError remaps those when rendering so visitors never see the raw sentinel.

// Exact matches that throwIfAuthFailed and detail loaders rely on. Do not rewrite these here.
const INTERNAL_SENTINELS = /^(unauthorized|not found\.?)$/i

// Lowercased exact gateway phrases become fixed studio copy below.
const EXACT_FRIENDLY: Record<string, string> = {
  'service unavailable': 'This did not load. Try again.',
  'forbidden.': 'You do not have permission to do that.',
  forbidden: 'You do not have permission to do that.',
  'invalid request body.': 'Something went wrong. Try again.',
  'invalid request body': 'Something went wrong. Try again.',
  'internal server error': 'Something went wrong. Try again.',
  'bad request': 'Something went wrong. Try again.',
}

// Any match here means the string must never appear in the UI. Fall back instead.
const TECHNICAL_PATTERNS: RegExp[] = [
  // SoftFetch and gateway down responses.
  /service unavailable/i,
  /invalid request body/i,
  /internal server error/i,
  // Node and browser network failure codes from softFetch catch paths.
  /\bECONNREFUSED\b|\bENOTFOUND\b|\bECONNRESET\b/i,
  /failed to fetch|networkerror|network request failed|load failed/i,
  // Stack, infra, and auth jargon from Spring or the gateway on :8082.
  /\bJWT\b|\bbearer token\b|\bpostgres\b|\bgateway\b|\bspring\b|\bhikari\b/i,
  /nullpointer|stacktrace|exception in thread|sqlstate/i,
  // Status codes and JSON fragments that leak from misparsed bodies.
  /status(?:\s+code)?\s*\d{3}/i,
  /^\d{3}\s+\w/,
  /[{[]/,
]

// Case-fold for EXACT_FRIENDLY lookups so gateway casing does not matter.
function normalizeKey(text: string) {
  return text.trim().toLowerCase()
}

// True when the string looks like infra noise rather than human-facing copy.
function looksTechnical(text: string): boolean {
  // Very long bodies are usually stack dumps or HTML error pages from a down hop.
  if (text.length > 220) return true
  return TECHNICAL_PATTERNS.some((pattern) => pattern.test(text))
}

/**
 * Sanitize a gateway or API message before throwing or storing.
 * Keeps Unauthorized and Not found. so isUnauthorizedError and isNotFoundError still match.
 * Callers in lib/api use this when mapping !ok responses to Error messages.
 */
export function sanitizeApiMessage(
  raw: string | null | undefined,
  fallback: string,
): string {
  const text = typeof raw === 'string' ? raw.trim() : ''
  // Empty body from softFetch 503 or a non-JSON gateway response.
  if (!text) return fallback
  // Preserve internal sentinels for auth clear and not-found routing.
  if (INTERNAL_SENTINELS.test(text)) return text

  // Known technical phrases become fixed studio wording.
  const mapped = EXACT_FRIENDLY[normalizeKey(text)]
  if (mapped) return mapped

  // Anything that still looks like infra noise becomes the caller fallback.
  if (looksTechnical(text)) return fallback
  // Otherwise keep the gateway sentence. Controllers aim for visitor-safe text already.
  return text
}

/**
 * UI-safe message from a caught error or string.
 * Never returns Unauthorized or Not found. Uses fallback or a sign-in prompt instead.
 * Forms and toast helpers call this after catch so visitors never see raw sentinels.
 */
export function userFacingError(err: unknown, fallback: string): string {
  // Normalize Error, string, or unknown into a trimmed message string.
  const text =
    err instanceof Error
      ? err.message.trim()
      : typeof err === 'string'
        ? err.trim()
        : ''
  if (!text) return fallback
  // 401 sentinel from throwIfAuthFailed. Prompt sign-in rather than showing Unauthorized.
  if (/^unauthorized$/i.test(text)) return 'Please sign in again.'
  // 404 sentinel. Caller supplies page-specific not-found copy via fallback.
  if (/^not found\.?$/i.test(text)) return fallback

  const mapped = EXACT_FRIENDLY[normalizeKey(text)]
  if (mapped) return mapped

  if (looksTechnical(text)) return fallback
  return text
}
