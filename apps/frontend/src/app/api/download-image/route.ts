// Same-origin Next route that proxies Azure Blob artwork bytes for Save As downloads.
// Browser download buttons cannot fetch blob URLs directly (no CORS on storage).
// Allowlist is strict: HTTPS, our storage hostname only, and /artworks/ path prefix.
import { NextRequest, NextResponse } from 'next/server'

// Storage account name drives the blob host allowlist. Falls back to the dev
// account so local setups without the env var still work.
const AZURE_STORAGE_ACCOUNT_NAME =
  process.env.AZURE_STORAGE_ACCOUNT_NAME
  ?? process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME
  ?? 'sandraartdevstorage'

// Allowlist of hostnames this proxy will fetch. One entry: our Azure Blob account.
// Rejects any other host so this route cannot be used as an open proxy.
// Do not add a CDN host. This project serves images from Blob only.
const ALLOWED_HOSTS = new Set([`${AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`])

// Returns a parsed URL when the query param passes the allowlist, otherwise null.
function isAllowedImageUrl(raw: string): URL | null {
  try {
    const url = new URL(raw)
    // HTTPS only so we never proxy cleartext upstream.
    if (url.protocol !== 'https:') return null
    // Hostname must be in ALLOWED_HOSTS. Arbitrary blob or third-party hosts are rejected.
    if (!ALLOWED_HOSTS.has(url.hostname)) return null
    // Artwork images live under /artworks/ in blob storage. Other containers stay blocked.
    if (!url.pathname.startsWith('/artworks/')) return null
    return url
  } catch {
    // Malformed url query values become a 400 from the caller.
    return null
  }
}

function extensionFromPath(pathname: string): string | null {
  // Prefer the blob path extension when the upstream Content-Type is generic.
  const match = pathname.match(/\.([a-z0-9]+)$/i)
  if (!match) return null
  const ext = match[1].toLowerCase()
  // jpeg becomes jpg so the Save As filename matches common OS defaults.
  if (ext === 'jpeg') return 'jpg'
  if (ext === 'jpg' || ext === 'png' || ext === 'webp' || ext === 'gif') return ext
  return null
}

// Fallback when the blob path has no known image extension.
function extensionFromContentType(contentType: string): string {
  const type = contentType.split(';')[0]?.trim().toLowerCase() ?? ''
  if (type === 'image/jpeg') return 'jpg'
  if (type === 'image/png') return 'png'
  if (type === 'image/webp') return 'webp'
  if (type === 'image/gif') return 'gif'
  // Unknown types still download as jpg so the browser gets a usable filename.
  return 'jpg'
}

// Turns the optional filename query into a safe base name for Content-Disposition.
function safeBaseName(raw: string | null): string {
  // Strip a trailing extension so we can append the real one from the blob.
  const withoutExt = (raw ?? 'artwork').replace(/\.[a-z0-9]+$/i, '')
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-|-$/g, '')
  // Empty after cleanup still needs a default download name.
  return cleaned || 'artwork'
}

/**
 * Same-origin download proxy so the browser can save Azure Blob images
 * without CORS (blob storage does not expose Access-Control-Allow-Origin).
 * Streams the original bytes. No format conversion.
 * Data hop: UI download button, then this route, then allowlist check, then Azure blob, then attachment response.
 * Query params: url (required blob HTTPS URL), filename (optional display title for Content-Disposition).
 */
export async function GET(request: NextRequest) {
  // UI download buttons pass the blob URL and an optional display title.
  const imageUrl = request.nextUrl.searchParams.get('url')
  const requestedName = request.nextUrl.searchParams.get('filename')

  if (!imageUrl) {
    return NextResponse.json({ error: 'Missing url' }, { status: 400 })
  }

  // Fail closed when the url query fails host, path, or protocol allowlist checks.
  const allowed = isAllowedImageUrl(imageUrl)
  if (!allowed) {
    return NextResponse.json({ error: 'URL not allowed' }, { status: 400 })
  }

  try {
    // Server-side fetch bypasses browser CORS. UI passes blob URLs from the API DTO imageUrl field.
    const upstream = await fetch(allowed.toString(), {
      cache: 'no-store',
      headers: { Accept: 'image/*' },
    })

    if (!upstream.ok || !upstream.body) {
      // Blob missing or Azure error becomes 502 so the UI can show a retry message.
      return NextResponse.json({ error: 'Upstream fetch failed' }, { status: 502 })
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    // Path extension wins when present. Content-Type fills gaps for extensionless blobs.
    const ext =
      extensionFromPath(allowed.pathname) ?? extensionFromContentType(contentType)
    const filename = `${safeBaseName(requestedName)}.${ext}`

    const headers = new Headers()
    headers.set('Content-Type', contentType)
    // attachment triggers Save As in the browser on the same origin as the Next app.
    headers.set('Content-Disposition', `attachment; filename="${filename}"`)
    // Private no-store keeps downloaded originals out of shared caches.
    headers.set('Cache-Control', 'private, no-store')

    // Stream Azure bytes straight to the browser. No re-encode hop.
    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    })
  } catch {
    // Network or unexpected fetch failures also become 502 for a consistent UI retry path.
    return NextResponse.json({ error: 'Download failed' }, { status: 502 })
  }
}
