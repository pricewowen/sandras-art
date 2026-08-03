import 'server-only'

/**
 * CSRF Origin check for cookie-authenticated Route Handlers.
 * Next.js Origin checks apply to Server Actions, not custom route.ts proxies.
 * Mutating /api/auth/* and /api/v1/* routes call assertSameOrigin first.
 * Complements SameSite=lax on the HttpOnly jwt cookie before the BFF forwards Bearer to :8082.
 */

// Prefer the proxy-forwarded host in Azure, then fall back to the Host header.
function requestHost(request: Request): string | null {
  const forwarded = request.headers.get('x-forwarded-host')
  if (forwarded) {
    // Azure and reverse proxies may send a comma-separated list. First is the client host.
    return forwarded.split(',')[0]?.trim().toLowerCase() || null
  }
  const host = request.headers.get('host')
  return host?.trim().toLowerCase() || null
}

/**
 * Normalize loopback hosts so Playwright CI (Origin localhost, Host 0.0.0.0 / 127.0.0.1)
 * still passes same-origin checks without weakening cross-site CSRF.
 */
function canonicalHost(host: string): string {
  const [name, port] = host.split(':')
  const loopback =
    name === 'localhost' || name === '127.0.0.1' || name === '0.0.0.0' || name === '[::1]'
  const normalizedName = loopback ? 'localhost' : name
  return port ? `${normalizedName}:${port}` : normalizedName
}

function hostsMatch(a: string, b: string): boolean {
  return canonicalHost(a) === canonicalHost(b)
}

// Parse Origin into a host for comparison against the request host.
function originHost(originHeader: string | null): string | null {
  if (!originHeader) return null
  try {
    return new URL(originHeader).host.toLowerCase()
  } catch {
    // Malformed Origin. Treat as missing so Referer can still save a same-site POST.
    return null
  }
}

// Parse Referer when Origin is absent (some same-site navigational POSTs).
function refererHost(refererHeader: string | null): string | null {
  if (!refererHeader) return null
  try {
    return new URL(refererHeader).host.toLowerCase()
  } catch {
    // Malformed Referer. Same as missing. Caller will reject the mutating request.
    return null
  }
}

/**
 * Returns null when the mutating request is same-origin.
 * Returns a 403 Response when Origin or Referer does not match Host.
 * Safe methods (GET, HEAD, OPTIONS) skip the check.
 * Complements SameSite=lax on the HttpOnly jwt cookie for BFF mutating routes.
 */
export function assertSameOrigin(request: Request): Response | null {
  const method = request.method.toUpperCase()
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    // Reads do not need CSRF. Cookie still goes with the request for auth.
    return null
  }

  const expected = requestHost(request)
  if (!expected) {
    // Without a host we cannot prove same-origin. Block the mutating call.
    return Response.json(
      { success: false, message: 'You do not have permission to do that.' },
      { status: 403 },
    )
  }

  const fromOrigin = originHost(request.headers.get('origin'))
  if (fromOrigin) {
    if (!hostsMatch(fromOrigin, expected)) {
      // Cross-site Origin. Do not forward to the gateway with the jwt cookie.
      return Response.json(
        { success: false, message: 'You do not have permission to do that.' },
        { status: 403 },
      )
    }
    // Origin matched Host. Safe to continue into gatewayProxy or auth bridges.
    return null
  }

  // Some browsers omit Origin on same-site navigational POSTs. Fall back to Referer.
  const fromReferer = refererHost(request.headers.get('referer'))
  if (fromReferer && hostsMatch(fromReferer, expected)) {
    return null
  }

  // No usable Origin or Referer match. Reject before the cookie is used upstream.
  return Response.json(
    { success: false, message: 'You do not have permission to do that.' },
    { status: 403 },
  )
}

