import { proxyToGateway } from '@/lib/server/gatewayProxy'

// Catch-all segment after /api/v1/. Example: artworks/123 becomes ['artworks', '123'].
type RouteContext = { params: Promise<{ path: string[] }> }

// Node runtime so streaming multipart and duplex body work for artwork uploads.
export const runtime = 'nodejs'
// Long enough for large image uploads through the BFF to artwork-service.
export const maxDuration = 60
// Artwork and commission image uploads can approach FieldLimits (~10MB).
// force-dynamic keeps this route out of the static cache so every call hits the gateway.
export const dynamic = 'force-dynamic'

/**
 * Same-origin BFF catch-all for browser /api/v1/*.
 * Goes to proxyToGateway, which CSRF-checks mutating methods, then forwards to INTERNAL_API_URL.
 * HttpOnly jwt cookie becomes Authorization Bearer. Browser never talks to the gateway directly.
 * Data hop: browser fetch('/api/v1/...'), then this handle, then proxyToGateway, then Spring gateway on :8082.
 */
async function handle(request: Request, context: RouteContext) {
  // Next 15+ params are async. Await before reading path segments.
  const { path } = await context.params
  // path segments after /api/v1/. Example: ['artworks'] becomes gateway /api/v1/artworks.
  // Empty path still forwards so the gateway can return its own 404.
  return proxyToGateway(request, path ?? [])
}

// All verbs share handle so CSRF, cookie-to-Bearer, and streaming stay in one place.
export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
