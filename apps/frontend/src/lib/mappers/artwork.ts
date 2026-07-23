/**
 * Boundary mapper from artwork-service API model to the UI catalog model.
 * Import API types from @/types and UI types from @/types/artwork. Do not mix them.
 */
import type { Artwork as ApiArtwork, ArtworkImage as ApiArtworkImage } from '@/types'
import type { Artwork as UiArtwork, ArtworkCategory, ArtworkStatus } from '@/types/artwork'
import { MISSING_ARTWORK_SRC } from '@/lib/media/placeholders'

// API snake-ish category strings become UI display labels for cards and filters.
function mapCategory(category: ApiArtwork['category']): ArtworkCategory {
  if (category === 'table') return 'Tables'
  return 'Wall Art'
}

// Catalog filters use a YYYY-MM-DD date string taken from dateCreated.
function mapListedAt(dateCreated?: string): string {
  if (!dateCreated) return ''
  return dateCreated.slice(0, 10)
}

// Shop sold/available becomes the UI Sold/Available badge used on cards.
function mapStatus(api: ApiArtwork): ArtworkStatus {
  if (api.shopStatus?.toLowerCase() === 'sold') return 'Sold'
  if (api.status?.toLowerCase() === 'sold') return 'Sold'
  return 'Available'
}

function resolveImageUrl(url: string | undefined | null): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  // Keep absolute blob URLs and local /public paths as-is. Prefix relative paths.
  if (trimmed.startsWith('/') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed
  }
  // Bare filenames become site-root paths for Next static or blob proxy.
  return `/${trimmed.replace(/^\/+/, '')}`
}

// Cover first by sortOrder then id so cards and galleries match the service order.
export function sortArtworkImages(images: ApiArtworkImage[]): ApiArtworkImage[] {
  return [...images].sort((a, b) => {
    const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER
    const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER
    if (orderA !== orderB) return orderA - orderB
    return (a.id ?? 0) - (b.id ?? 0)
  })
}

// API numeric id and raw images become string id plus resolved URL list for the UI.
export function mapArtworkToUi(api: ApiArtwork): UiArtwork {
  const imageUrls =
    sortArtworkImages(api.images ?? [])
      .map((img) => resolveImageUrl(img.imageUrl))
      .filter((url): url is string => Boolean(url))

  // listedAt comes from dateCreated for portfolio date filters in browse.
  return {
    id: String(api.id),
    title: api.title,
    category: mapCategory(api.category),
    dimensions: api.dimensions ?? '',
    shape: api.shape === 'circle' || api.shape === 'rectangle' ? api.shape : null,
    width: api.width ?? null,
    height: api.height ?? null,
    diameter: api.diameter ?? null,
    dimUnit:
      api.dimUnit === 'cm' || api.dimUnit === 'ft' || api.dimUnit === 'in' ? api.dimUnit : null,
    medium: api.medium,
    price: api.price,
    status: mapStatus(api),
    image: imageUrls[0] ?? MISSING_ARTWORK_SRC,
    images: imageUrls,
    listingType: api.listingType ?? 'portfolio',
    description: api.description ?? '',
    listedAt: mapListedAt(api.dateCreated),
  }
}

// Batch helper used by catalog loaders after each API page.
export function mapArtworksToUi(items: ApiArtwork[]): UiArtwork[] {
  return items.map(mapArtworkToUi)
}
