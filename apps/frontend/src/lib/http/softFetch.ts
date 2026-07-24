/**
 * Soft HTTP for gateway calls.
 *
 * Next.js instruments `window.fetch` and will open the runtime error overlay on
 * connection-refused TypeErrors even when callers wrap fetch in try/catch.
 * Browser requests therefore use XHR so a down gateway never surfaces that overlay.
 * Server and RSC still use fetch with a swallowed catch that becomes a synthetic 503.
 */

/** Default wait when callers do not pass AbortSignal (keeps sign-up from spinning forever). */
const DEFAULT_TIMEOUT_MS = 20_000

function unavailableResponse(): Response {
  // Synthetic 503 so api.ts read helpers can treat offline the same as a bad HTTP status.
  return new Response(null, { status: 503, statusText: 'Service Unavailable' })
}

function timeoutResponse(): Response {
  // Distinct from offline 503 so register/forgot can show a clear timeout message.
  return new Response(JSON.stringify({ message: 'Request timed out. Try again.' }), {
    status: 408,
    statusText: 'Request Timeout',
    headers: { 'Content-Type': 'application/json' },
  })
}

// Resolve timeout ms from AbortSignal deadline or the default.
function resolveTimeoutMs(init?: RequestInit): number {
  const signal = init?.signal
  if (signal?.aborted) return 0
  // AbortSignal.timeout(ms) exposes a deadline in supporting browsers.
  const anySignal = signal as AbortSignal & { timeout?: number }
  if (typeof anySignal?.timeout === 'number' && Number.isFinite(anySignal.timeout)) {
    return Math.max(0, anySignal.timeout)
  }
  return DEFAULT_TIMEOUT_MS
}

// Browser path. Builds a fetch-like Response from XMLHttpRequest so api.ts stays shared.
function xhrRequest(input: string, init?: RequestInit): Promise<Response> {
  return new Promise((resolve) => {
    try {
      const method = (init?.method ?? 'GET').toUpperCase()
      const xhr = new XMLHttpRequest()
      // Full gateway URL including BASE prefix is passed in from api.ts.
      xhr.open(method, input, true)

      const timeoutMs = resolveTimeoutMs(init)
      // XHR timeout covers hung SMTP proxies when the backend still blocks.
      xhr.timeout = timeoutMs

      if (init?.credentials === 'include') {
        // Not used today. jwt travels in Authorization instead of a cross-site cookie.
        xhr.withCredentials = true
      }

      const headers = init?.headers
      if (headers) {
        // Normalize Headers, array pairs, or plain objects into one loop.
        const entries =
          headers instanceof Headers
            ? Array.from(headers.entries())
            : Array.isArray(headers)
              ? headers
              : Object.entries(headers)
        for (const [key, value] of entries) {
          if (value == null) continue
          // Let the browser set multipart boundaries for FormData artwork uploads.
          if (key.toLowerCase() === 'content-type' && init.body instanceof FormData) {
            continue
          }
          xhr.setRequestHeader(key, String(value))
        }
      }

      const signal = init?.signal
      if (signal) {
        if (signal.aborted) {
          resolve(timeoutResponse())
          return
        }
        // Caller abort maps to the same timeout response as xhr.timeout.
        signal.addEventListener(
          'abort',
          () => {
            try {
              xhr.abort()
            } catch {
              // ignore
            }
          },
          { once: true },
        )
      }

      xhr.onload = () => {
        const headerLines = xhr.getAllResponseHeaders()
        const responseHeaders = new Headers()
        for (const line of headerLines.trim().split(/[\r\n]+/)) {
          const idx = line.indexOf(':')
          if (idx === -1) continue
          responseHeaders.append(line.slice(0, idx).trim(), line.slice(idx + 1).trim())
        }
        // Wrap XHR output as a fetch Response so api.ts can share one code path.
        resolve(
          new Response(xhr.responseText, {
            status: xhr.status,
            statusText: xhr.statusText,
            headers: responseHeaders,
          }),
        )
      }

      // Network down becomes 503. Timeout / abort become 408 with a clear message.
      xhr.onerror = () => resolve(unavailableResponse())
      xhr.ontimeout = () => resolve(timeoutResponse())
      xhr.onabort = () => resolve(timeoutResponse())

      const body = init?.body
      if (body == null || method === 'GET' || method === 'HEAD') {
        xhr.send()
      } else if (typeof body === 'string' || body instanceof Blob || body instanceof FormData) {
        // JSON strings and multipart FormData from api.ts mutations go here.
        xhr.send(body)
      } else if (body instanceof URLSearchParams) {
        xhr.send(body.toString())
      } else if (body instanceof ArrayBuffer) {
        xhr.send(body)
      } else {
        // ReadableStream and other RequestInit bodies fall back without throwing.
        resolve(unavailableResponse())
      }
    } catch {
      resolve(unavailableResponse())
    }
  })
}

// Server and RSC path. fetch is safe here because there is no Next overlay for Node.
async function fetchRequest(input: string, init?: RequestInit): Promise<Response> {
  try {
    const signal =
      init?.signal
      ?? (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal
        ? AbortSignal.timeout(DEFAULT_TIMEOUT_MS)
        : undefined)
    // Server components and RSC have no window.fetch overlay problem.
    return await fetch(input, { ...init, signal })
  } catch (error) {
    // AbortError from AbortSignal.timeout becomes 408; other failures stay soft 503.
    if (
      error instanceof Error
      && (error.name === 'AbortError' || error.name === 'TimeoutError')
    ) {
      return timeoutResponse()
    }
    // Connection refused to :8082 becomes the same soft 503 the browser path uses.
    return unavailableResponse()
  }
}

/** Never throws. Connection failures become HTTP 503 responses. Timeouts become 408. */
export async function softFetch(input: string, init?: RequestInit): Promise<Response> {
  if (typeof XMLHttpRequest !== 'undefined') {
    // Browser catalog reads hit this path so a down gateway never opens the Next overlay.
    return xhrRequest(input, init)
  }
  // Node and edge runtimes without XHR use the fetch fallback.
  return fetchRequest(input, init)
}

// UI copy helper. Matches messages from soft-fail reads and synthetic 503 responses.
export function isNetworkFailureMessage(value: unknown): boolean {
  if (value == null) return false
  // Accept plain strings, Error instances, or objects with a message field.
  const message =
    typeof value === 'string'
      ? value
      : value instanceof Error
        ? value.message
        : typeof value === 'object' && 'message' in value
          ? String((value as { message: unknown }).message)
          : String(value)
  const lower = message.toLowerCase()
  // Phrases come from browser TypeErrors, softFetch 503 text, and api.ts soft-fail messages.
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
