import { proxyToGateway } from '@/lib/server/gatewayProxy'

type RouteContext = { params: Promise<{ path: string[] }> }

// Node runtime so streaming multipart and duplex body work for artwork uploads.
export const runtime = 'nodejs'
// Long enough for large image uploads through the BFF to artwork-service.
export const maxDuration = 60
// Artwork and commission image uploads can approach FieldLimits (~10MB).
export const dynamic = 'force-dynamic'

/**
 * Same-origin BFF catch-all for browser /api/v1/*.
 * Goes to proxyToGateway, which CSRF-checks mutating methods, then forwards to INTERNAL_API_URL.
 * HttpOnly jwt cookie becomes Authorization Bearer. Browser never talks to the gateway directly.
 */
async function handle(request: Request, context: RouteContext) {
  const { path } = await context.params
  // path segments after /api/v1/. Example: ['artworks'] becomes gateway /api/v1/artworks.
  return proxyToGateway(request, path ?? [])
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
