import 'server-only'

// Same-origin BFF hop: browser /api/v1/*, then this proxy, then Spring gateway INTERNAL_API_URL.
// CSRF runs first on mutating methods. Then the HttpOnly jwt becomes Authorization Bearer.
// Multipart bodies stream through without rewriting Content-Type.
// Resource 401s do not clear the session cookie (misconfigured upstream must not sign users out).
// Session revoke stays on /api/auth/session (/auth/me 401) and /api/auth/logout.
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { getInternalApiBase, JWT_COOKIE_NAME } from './apiBase'
import { assertSameOrigin } from './csrf'

// Hop-by-hop and sensitive headers that must not be copied to the gateway or back to the browser.
const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'host',
  // Browser Cookie header stays on the Next side. Gateway gets Bearer only.
  'cookie',
  'content-length',
])

/**
 * Browser CORS / fetch metadata must not reach the Spring gateway.
 * assertSameOrigin already ran on the BFF. Forwarding Origin (e.g. Playwright
 * http://localhost:3000) makes prod GATEWAY_CORS_ORIGIN_PATTERNS reject with 403
 * while /api/auth/login works (that bridge never forwards Origin).
 */
function isBrowserOnlyHeader(name: string): boolean {
  return (
    name === 'origin' ||
    name === 'referer' ||
    name === 'authorization' ||
    name.startsWith('sec-fetch-')
  )
}

/**
 * Forward a subset of request headers to the gateway.
 * Does not forward cookies or browser Origin. Authorization is always set from the HttpOnly jwt cookie.
 */
function forwardRequestHeaders(request: Request, bearerToken: string | undefined): Headers {
  const headers = new Headers()
  request.headers.forEach((value, key) => {
    const lower = key.toLowerCase()
    if (HOP_BY_HOP.has(lower)) return
    // Drop browser Authorization and CORS/fetch metadata. BFF owns Bearer + CSRF.
    if (isBrowserOnlyHeader(lower)) return
    headers.set(key, value)
  })
  if (bearerToken) {
    // Gateway and microservices expect Authorization Bearer, not a browser cookie.
    headers.set('Authorization', `Bearer ${bearerToken}`)
  }
  return headers
}

// Builds INTERNAL_API_URL plus path segments and the original query string.
function buildUpstreamUrl(pathSegments: string[], search: string): string {
  // Default gateway is http://localhost:8082/api/v1 when INTERNAL_API_URL is unset.
  const base = getInternalApiBase()
  // Encode each segment so artwork ids and guest tokens stay path-safe.
  const path = pathSegments.map(encodeURIComponent).join('/')
  // search already includes the leading ? when present.
  return `${base}/${path}${search}`
}

/**
 * Proxy a browser same-origin /api/v1 request to the Spring gateway.
 * CSRF runs first on mutating methods. Then the HttpOnly jwt becomes Bearer.
 * Upstream is INTERNAL_API_URL (never a loopback into Next).
 * Multipart bodies stream through without rewriting Content-Type.
 */
export async function proxyToGateway(
  request: Request,
  pathSegments: string[],
): Promise<Response> {
  // Mutating routes need same-origin. GET skips inside assertSameOrigin.
  const csrf = assertSameOrigin(request)
  if (csrf) return csrf

  const cookieStore = await cookies()
  // HttpOnly jwt set by /api/auth/* bridges. Browser JS cannot read it.
  const rawCookie = cookieStore.get(JWT_COOKIE_NAME)?.value
  // Cookie may still be percent-encoded from legacy client writes during rollout.
  let bearer: string | undefined
  if (rawCookie) {
    try {
      bearer = decodeURIComponent(rawCookie)
    } catch {
      bearer = rawCookie
    }
  }

  const url = new URL(request.url)
  // pathSegments come from /api/v1/[...path]. Example: artworks, 12 becomes artworks/12 on the gateway.
  const upstreamUrl = buildUpstreamUrl(pathSegments, url.search)
  const method = request.method.toUpperCase()
  // Builds outbound headers. Cookie stays local. Bearer is set when present.
  const headers = forwardRequestHeaders(request, bearer)

  const init: RequestInit = {
    method,
    headers,
    // Do not forward browser cookies to the gateway.
    redirect: 'manual',
  }

  if (method !== 'GET' && method !== 'HEAD') {
    // Pass body through (JSON or multipart). Avoid buffering when possible.
    init.body = request.body
    // Required for streaming request bodies in undici/Node fetch.
    ;(init as RequestInit & { duplex?: string }).duplex = 'half'
  }

  let upstream: Response
  try {
    upstream = await fetch(upstreamUrl, init)
  } catch {
    // Gateway or network down. Soft 503 for the browser without leaking internals.
    return NextResponse.json(
      { success: false, message: 'This did not load. Try again.' },
      { status: 503 },
    )
  }

  const responseHeaders = new Headers()
  upstream.headers.forEach((value, key) => {
    const lower = key.toLowerCase()
    if (HOP_BY_HOP.has(lower)) return
    // Avoid leaking upstream Set-Cookie into the browser. Session cookie is owned by Next.
    if (lower === 'set-cookie') return
    responseHeaders.set(key, value)
  })

  // Stream the gateway body back to the browser. Status codes pass through unchanged.
  // Do not clear the HttpOnly jwt on resource 401: order/commission misconfig would
  // sign the user out while /auth/me still works. AuthGate + /api/auth/session own revoke.
  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: responseHeaders,
  })
}
