import { NextRequest, NextResponse } from 'next/server'

// Only our Azure blob host may be fetched. Blocks open redirects and arbitrary upstream hops.
const ALLOWED_HOSTS = new Set(['sandraartdevstorage.blob.core.windows.net'])

function isAllowedImageUrl(raw: string): URL | null {
  try {
    const url = new URL(raw)
    if (url.protocol !== 'https:') return null
    if (!ALLOWED_HOSTS.has(url.hostname)) return null
    // Artwork images live under /artworks/ in blob storage.
    if (!url.pathname.startsWith('/artworks/')) return null
    return url
  } catch {
    return null
  }
}

function extensionFromPath(pathname: string): string | null {
  // Prefer the blob path extension when the upstream Content-Type is generic.
  const match = pathname.match(/\.([a-z0-9]+)$/i)
  if (!match) return null
  const ext = match[1].toLowerCase()
  if (ext === 'jpeg') return 'jpg'
  if (ext === 'jpg' || ext === 'png' || ext === 'webp' || ext === 'gif') return ext
  return null
}

function extensionFromContentType(contentType: string): string {
  const type = contentType.split(';')[0]?.trim().toLowerCase() ?? ''
  if (type === 'image/jpeg') return 'jpg'
  if (type === 'image/png') return 'png'
  if (type === 'image/webp') return 'webp'
  if (type === 'image/gif') return 'gif'
  return 'jpg'
}

function safeBaseName(raw: string | null): string {
  const withoutExt = (raw ?? 'artwork').replace(/\.[a-z0-9]+$/i, '')
  const cleaned = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-|-$/g, '')
  return cleaned || 'artwork'
}

/**
 * Same-origin download proxy so the browser can save Azure Blob images
 * without CORS (blob storage does not expose Access-Control-Allow-Origin).
 * Streams the original bytes. No format conversion.
 */
export async function GET(request: NextRequest) {
  const imageUrl = request.nextUrl.searchParams.get('url')
  const requestedName = request.nextUrl.searchParams.get('filename')

  if (!imageUrl) {
    return NextResponse.json({ error: 'Missing url' }, { status: 400 })
  }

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
      return NextResponse.json({ error: 'Upstream fetch failed' }, { status: 502 })
    }

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream'
    const ext =
      extensionFromPath(allowed.pathname) ?? extensionFromContentType(contentType)
    const filename = `${safeBaseName(requestedName)}.${ext}`

    const headers = new Headers()
    headers.set('Content-Type', contentType)
    // attachment triggers Save As in the browser on the same origin as the Next app.
    headers.set('Content-Disposition', `attachment; filename="${filename}"`)
    headers.set('Cache-Control', 'private, no-store')

    return new NextResponse(upstream.body, {
      status: 200,
      headers,
    })
  } catch {
    return NextResponse.json({ error: 'Download failed' }, { status: 502 })
  }
}
