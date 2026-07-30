/**
 * Soft HTTP for gateway calls from `@/lib/api`.
 *
 * Uses standard fetch everywhere (no XHR). Connection failures and timeouts become
 * synthetic 503 / 408 responses so callers never see thrown TypeErrors.
 * Callers in the api modules decide soft-fail empty lists versus throw on mutations.
 */

// Default wait when callers do not pass AbortSignal (keeps sign-up from spinning forever).
const DEFAULT_TIMEOUT_MS = 20_000

// Synthetic empty body when the gateway or network is unreachable.
function unavailableResponse(): Response {
  return new Response(null, { status: 503, statusText: 'Service Unavailable' })
}

// Synthetic JSON body when AbortSignal.timeout (or caller abort) fires.
function timeoutResponse(): Response {
  return new Response(JSON.stringify({ message: 'Request timed out. Try again.' }), {
    status: 408,
    statusText: 'Request Timeout',
    headers: { 'Content-Type': 'application/json' },
  })
}

// How long softFetch should wait when the caller did not supply its own AbortSignal.
function resolveTimeoutMs(init?: RequestInit): number {
  // Caller already aborted. Skip attaching another timeout layer.
  if (init?.signal?.aborted) return 0
  return DEFAULT_TIMEOUT_MS
}

// Never throws. Connection failures become HTTP 503 responses. Timeouts become 408.
// Browser and RSC both use this path before lib/api decides soft-fail vs throw.
export async function softFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    const timeoutMs = resolveTimeoutMs(init)
    // Reuse caller AbortSignal when present. Otherwise attach a timeout so hung sockets resolve.
    const signal =
      init?.signal
      ?? (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal && timeoutMs > 0
        ? AbortSignal.timeout(timeoutMs)
        : undefined)
    return await fetch(input, { ...init, signal })
  } catch (error) {
    // Abort or timeout from AbortSignal.timeout becomes 408 so UI can show distinct copy.
    if (
      error instanceof Error
      && (error.name === 'AbortError' || error.name === 'TimeoutError')
    ) {
      return timeoutResponse()
    }
    // DNS, connection refused, or CORS network errors become soft 503 for api modules.
    return unavailableResponse()
  }
}

// UI copy helper. Matches messages from soft-fail reads and synthetic 503 responses.
// Used so empty-state banners can say the catalog is down instead of a generic error.
export function isNetworkFailureMessage(value: unknown): boolean {
  if (value == null) return false
  // Normalize string, Error, or { message } shapes from api soft-fail returns.
  const message =
    typeof value === 'string'
      ? value
      : value instanceof Error
        ? value.message
        : typeof value === 'object' && 'message' in value
          ? String((value as { message: unknown }).message)
          : String(value)
  const lower = message.toLowerCase()
  return (
    lower.includes('failed to fetch')
    || lower.includes('networkerror')
    || lower.includes('network request failed')
    || lower.includes('load failed')
    || lower.includes('service unavailable')
    || lower.includes('timed out')
    || lower.includes('failed to fetch artworks')
    || lower.includes('failed to fetch commissions')
    || lower.includes('failed to fetch orders')
    || lower.includes('catalog unavailable')
  )
}
