/**
 * Boundary mapper from artwork-service API model to the UI catalog model.
 * After GET /artworks (BFF then gateway then artwork-service), ApiArtwork DTOs
 * become UiArtwork for browse grids, header search, related rails, and detail.
 * Import API types from @/types and UI types from @/types/artwork. Do not mix them.
 */
import type { ApiArtwork, ArtworkImage as ApiArtworkImage } from '@/types'
import type { UiArtwork, ArtworkCategory, ArtworkStatus } from '@/types/artwork'
import { MISSING_MEDIA_SRC } from '@/lib/media/placeholders'
import {
  TAXONOMY_MAX_MATERIALS,
  TAXONOMY_MAX_STYLES,
  coerceTaxonomyArray,
  titleCaseTaxonomy,
} from '@/lib/taxonomy'

// API slug categories become UI display labels for cards and browse filter chips.
function mapCategory(category: ApiArtwork['category']): ArtworkCategory {
  if (!category?.trim()) return 'Other'
  if (category === 'table') return 'Tables'
  if (category === 'wall-art') return 'Wall Art'
  return titleCaseTaxonomy(category) || category.trim() || 'Other'
}

// Catalog filters use a YYYY-MM-DD date string taken from dateCreated.
function mapListedAt(dateCreated?: string): string {
  if (!dateCreated) return ''
  // ISO timestamps shrink to the date portion used by portfolio from/to filters.
  return dateCreated.slice(0, 10)
}

// Shop sold/available becomes the UI Sold/Available badge used on cards.
function mapStatus(api: ApiArtwork): ArtworkStatus {
  // Prefer shopStatus when present, then fall back to the display status string.
  if (api.shopStatus?.toLowerCase() === 'sold') return 'Sold'
  if (api.status?.toLowerCase() === 'sold') return 'Sold'
  return 'Available'
}

// API imageUrl strings become browser-usable paths for cards and galleries.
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
    // Missing sortOrder sorts last so incomplete rows do not steal the cover slot.
    const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER
    const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER
    if (orderA !== orderB) return orderA - orderB
    // Stable tie-break by id when two images share the same sortOrder.
    return (a.id ?? 0) - (b.id ?? 0)
  })
}

// One API artwork DTO becomes one UiArtwork for catalog pages, search hits, and related rails.
export function mapArtworkToUi(api: ApiArtwork): UiArtwork {
  // Sorted image URLs feed the cover image and the detail gallery.
  const imageUrls =
    sortArtworkImages(api.images ?? [])
      .map((img) => resolveImageUrl(img.imageUrl))
      .filter((url): url is string => Boolean(url))

  // listedAt comes from dateCreated for portfolio date filters in browse.
  return {
    // String id matches Next route params and client catalog keys.
    id: String(api.id),
    title: api.title,
    // Mapped label must match BROWSE_CATEGORY_OPTIONS values in browseQuery.
    category: mapCategory(api.category),
    // Free-text dimensions stay for search and legacy display when columns are empty.
    dimensions: api.dimensions ?? '',
    // Structured size fields go to browse size filters and related-artwork scoring.
    shape: api.shape === 'circle' || api.shape === 'rectangle' ? api.shape : null,
    width: api.width ?? null,
    height: api.height ?? null,
    diameter: api.diameter ?? null,
    dimUnit:
      api.dimUnit === 'cm' || api.dimUnit === 'ft' || api.dimUnit === 'in' ? api.dimUnit : null,
    materials: coerceTaxonomyArray(api.materials, TAXONOMY_MAX_MATERIALS),
    // Shop price stays numeric for price filters and CadPrice display later.
    price: api.price,
    status: mapStatus(api),
    // First sorted URL is the card cover. Placeholder fills gaps with no media.
    image: imageUrls[0] ?? MISSING_MEDIA_SRC,
    images: imageUrls,
    // Missing listingType defaults to portfolio so browse mode filters stay safe.
    listingType: api.listingType ?? 'portfolio',
    styles: coerceTaxonomyArray(api.styles, TAXONOMY_MAX_STYLES),
    description: api.description ?? '',
    listedAt: mapListedAt(api.dateCreated),
  }
}

// Batch helper used by catalog loaders and search after each API response.
export function mapArtworksToUi(items: ApiArtwork[]): UiArtwork[] {
  // Each API page from getArtworks or searchArtworks becomes UI rows for cards and typeahead.
  return items.map(mapArtworkToUi)
}
