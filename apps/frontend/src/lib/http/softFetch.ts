/**
 * Soft HTTP for gateway calls.
 *
 * Next.js instruments `window.fetch` and will open the runtime error overlay on
 * connection-refused TypeErrors even when callers wrap fetch in try/catch.
 * Browser requests therefore use XHR so a down gateway never surfaces that overlay.
 * Server and RSC still use fetch with a swallowed catch that becomes a synthetic 503.
 */

function unavailableResponse(): Response {
  // Synthetic 503 so api.ts read helpers can treat offline the same as a bad HTTP status.
  return new Response(null, { status: 503, statusText: 'Service Unavailable' })
}

function xhrRequest(input: string, init?: RequestInit): Promise<Response> {
  return new Promise((resolve) => {
    try {
      const method = (init?.method ?? 'GET').toUpperCase()
      const xhr = new XMLHttpRequest()
      // Full gateway URL including BASE prefix is passed in from api.ts.
      xhr.open(method, input, true)

      if (init?.credentials === 'include') {
        // Not used today. jwt travels in Authorization instead of a cross-site cookie.
        xhr.withCredentials = true
      }

      const headers = init?.headers
      if (headers) {
        const entries =
          headers instanceof Headers
            ? Array.from(headers.entries())
            : Array.isArray(headers)
              ? headers
              : Object.entries(headers)
        for (const [key, value] of entries) {
          if (value == null) continue
          // Let the browser set multipart boundaries.
          if (key.toLowerCase() === 'content-type' && init.body instanceof FormData) {
            continue
          }
          xhr.setRequestHeader(key, String(value))
        }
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

      xhr.onerror = () => resolve(unavailableResponse())
      xhr.ontimeout = () => resolve(unavailableResponse())
      xhr.onabort = () => resolve(unavailableResponse())

      const body = init?.body
      if (body == null || method === 'GET' || method === 'HEAD') {
        xhr.send()
      } else if (typeof body === 'string' || body instanceof Blob || body instanceof FormData) {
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

async function fetchRequest(input: string, init?: RequestInit): Promise<Response> {
  try {
    // Server components and RSC have no window.fetch overlay problem.
    return await fetch(input, init)
  } catch {
    return unavailableResponse()
  }
}

/** Never throws. Connection failures become HTTP 503 responses. */
export async function softFetch(input: string, init?: RequestInit): Promise<Response> {
  if (typeof XMLHttpRequest !== 'undefined') {
    // Browser catalog reads hit this path so a down gateway never opens the Next overlay.
    return xhrRequest(input, init)
  }
  return fetchRequest(input, init)
}

// UI copy helper. Matches messages from soft-fail reads and synthetic 503 responses.
export function isNetworkFailureMessage(value: unknown): boolean {
  if (value == null) return false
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
    || lower.includes('failed to fetch artworks')
    || lower.includes('failed to fetch commissions')
    || lower.includes('failed to fetch orders')
    || lower.includes('catalog unavailable')
  )
}
