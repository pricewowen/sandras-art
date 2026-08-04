/**
 * Maps BrowseFilters plus listing and page into gateway query params.
 * Used by GET /artworks (one page) and GET /artworks/facets (sidebar counts).
 * Browser URL is the source of truth. browseQuery parses it into BrowseFilters,
 * then these builders send the same filters to the BFF, then gateway, then artwork-service.
 * UI chip values (wall art, tables) become DB slugs (wall-art, table).
 */
import {
  BROWSE_PRICE_CEILING,
  BROWSE_PRICE_FLOOR,
  BROWSE_PRICE_STEP,
  hasStatusFilter,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types'
import { titleCaseTaxonomy } from '@/lib/taxonomy'

// Internal browse chip value becomes artwork-service category column slug.
const CATEGORY_TO_API: Record<string, string> = {
  'wall art': 'wall-art',
  tables: 'table',
}

// Artwork-service category column becomes browse chip value used in the sidebar.
const CATEGORY_FROM_API: Record<string, string> = {
  'wall-art': 'wall art',
  table: 'tables',
}

export type ArtworkListQuery = {
  // shop or portfolio listing mode for artwork-service.
  listing?: ArtworkListing
  // Parsed from the catalog URL. Same object facets use.
  filters?: BrowseFilters
  /** Zero-based page index for Spring paging. */
  page?: number
  // Page size. Catalog grids use CATALOG_PAGE_SIZE (12).
  size?: number
  /** Direct shopStatus when not deriving from BrowseFilters.statuses. */
  shopStatus?: 'available' | 'sold'
}

/** Append browse filter params shared by list and facets endpoints. */
function appendBrowseFilterParams(
  params: URLSearchParams,
  listing: ArtworkListing | undefined,
  filters: BrowseFilters | undefined,
  shopStatus?: 'available' | 'sold',
) {
  // listing= tells artwork-service which catalog table slice to query.
  if (listing) params.set('listing', listing)

  if (!filters) {
    // Related-rail and similar helpers may pass shopStatus without a full BrowseFilters object.
    if (shopStatus) params.set('shopStatus', shopStatus)
    return
  }

  for (const category of filters.categories) {
    // Chip "wall art" becomes category=wall-art. Unknown values pass through for legacy URL/data.
    const slug =
      CATEGORY_TO_API[category] ??
      CATEGORY_TO_API[category.toLowerCase()] ??
      category
    params.append('category', slug)
  }

  for (const medium of filters.mediums) {
    // Repeated medium= params. Service exact-matches material names (case-insensitive).
    params.append('medium', medium)
  }

  for (const style of filters.styles) {
    // Repeated style= params. Service exact-matches style names (case-insensitive).
    params.append('style', style)
  }

  if (filters.queries.length > 0) {
    // Space-joined q= tokens. Same AND free-text search as header typeahead.
    params.set('q', filters.queries.join(' '))
  }

  if (listing === 'shop') {
    // Shop price bounds go to artwork-service minPrice and maxPrice columns.
    if (filters.minPrice != null) params.set('minPrice', String(filters.minPrice))
    if (filters.maxPrice != null) params.set('maxPrice', String(filters.maxPrice))
    if (hasStatusFilter(filters)) {
      // Exactly one status chip becomes shopStatus=available or sold.
      params.set('shopStatus', filters.statuses[0]!.toLowerCase())
    } else if (shopStatus) {
      params.set('shopStatus', shopStatus)
    }
  } else if (listing === 'portfolio') {
    // Portfolio date range uses from= and to= against dateCreated on the service.
    if (filters.dateFrom) params.set('from', filters.dateFrom)
    if (filters.dateTo) params.set('to', filters.dateTo)
  } else if (shopStatus) {
    params.set('shopStatus', shopStatus)
  }

  // Size filters become shape, w, h, d, and optional unit for the service size matcher.
  if (filters.dimShape) params.set('shape', filters.dimShape)
  if (filters.dimShape !== 'circle') {
    if (filters.dimWidth != null) params.set('w', String(filters.dimWidth))
    if (filters.dimHeight != null) params.set('h', String(filters.dimHeight))
  }
  if (filters.dimShape !== 'rectangle' && filters.dimDiameter != null) {
    params.set('d', String(filters.dimDiameter))
  }
  if (
    (filters.dimShape != null ||
      filters.dimWidth != null ||
      filters.dimHeight != null ||
      filters.dimDiameter != null) &&
    filters.dimUnit &&
    filters.dimUnit !== 'in'
  ) {
    // Default inches stay off the query so links stay short.
    params.set('unit', filters.dimUnit)
  }

  if (filters.sort && filters.sort !== 'newest') {
    // Newest is the service default, so it stays off the query string.
    params.set('sort', filters.sort)
  }
}

export function artworkListSearchParams(query: ArtworkListQuery): URLSearchParams {
  // Builds the query string for GET /artworks after the BFF and gateway hop.
  const params = new URLSearchParams()
  appendBrowseFilterParams(params, query.listing, query.filters, query.shopStatus)
  // Spring page is zero-based. Catalog URL page=1 becomes page=0 here.
  params.set('page', String(query.page ?? 0))
  params.set('size', String(query.size ?? 12))
  return params
}

export function artworkFacetsSearchParams(
  listing: ArtworkListing,
  filters?: BrowseFilters,
): URLSearchParams {
  // Same filters as the list call, without page or size, for GET /artworks/facets.
  const params = new URLSearchParams()
  appendBrowseFilterParams(params, listing, filters)
  return params
}

export type ArtworkFacets = {
  // Stepped later for the shop dual-range price slider.
  priceMin: number | null
  priceMax: number | null
  // Portfolio date input bounds from the matching set.
  dateMin?: string
  dateMax?: string
  // Total rows matching the current URL filters (drives result counts).
  totalMatches: number
  // Chip keys after normalizeFacetCounts (wall art, Available, Title Case tags).
  categoryCounts: Record<string, number>
  mediumCounts: Record<string, number>
  styleCounts: Record<string, number>
  statusCounts: Record<string, number>
}

/** Map API facet maps onto browse chip keys (wall art / Available / Title Case tags). */
export function normalizeFacetCounts(raw: {
  categoryCounts?: Record<string, number> | null
  mediumCounts?: Record<string, number> | null
  styleCounts?: Record<string, number> | null
  statusCounts?: Record<string, number> | null
}): Pick<ArtworkFacets, 'categoryCounts' | 'mediumCounts' | 'styleCounts' | 'statusCounts'> {
  const categoryCounts: Record<string, number> = {}
  for (const [key, count] of Object.entries(raw.categoryCounts ?? {})) {
    // Service slug wall-art becomes chip key "wall art". Freeform stays Title Case.
    const lower = key.toLowerCase()
    const chip =
      CATEGORY_FROM_API[lower] ??
      (titleCaseTaxonomy(key) || key.trim())
    if (!chip) continue
    categoryCounts[chip] = (categoryCounts[chip] ?? 0) + count
  }

  const mediumCounts = mergeTitleCaseCounts(raw.mediumCounts)
  const styleCounts = mergeTitleCaseCounts(raw.styleCounts)

  const statusCounts: Record<string, number> = {}
  for (const [key, count] of Object.entries(raw.statusCounts ?? {})) {
    const lower = key.toLowerCase()
    // Service sold/available become UI Sold/Available chip keys.
    if (lower === 'sold') statusCounts.Sold = (statusCounts.Sold ?? 0) + count
    else if (lower === 'available') statusCounts.Available = (statusCounts.Available ?? 0) + count
    else statusCounts[key] = (statusCounts[key] ?? 0) + count
  }

  return { categoryCounts, mediumCounts, styleCounts, statusCounts }
}

function mergeTitleCaseCounts(
  raw: Record<string, number> | null | undefined,
): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const [key, count] of Object.entries(raw ?? {})) {
    const label = titleCaseTaxonomy(key)
    if (!label) continue
    const existing = Object.keys(counts).find((k) => k.toLowerCase() === label.toLowerCase())
    if (existing) counts[existing] = (counts[existing] ?? 0) + count
    else counts[label] = count
  }
  return counts
}

/** Snap listing price bounds to the dual-range slider step. */
export function steppedPriceBounds(
  priceMin: number | null | undefined,
  priceMax: number | null | undefined,
): { min: number; max: number } {
  if (
    priceMin == null ||
    priceMax == null ||
    !Number.isFinite(priceMin) ||
    !Number.isFinite(priceMax) ||
    priceMin <= 0
  ) {
    // No priced matches yet. Fall back to the default shop slider range.
    return { min: BROWSE_PRICE_FLOOR, max: BROWSE_PRICE_CEILING }
  }
  const steppedMin = Math.floor(priceMin / BROWSE_PRICE_STEP) * BROWSE_PRICE_STEP
  const steppedMax = Math.ceil(priceMax / BROWSE_PRICE_STEP) * BROWSE_PRICE_STEP
  if (steppedMax <= steppedMin) {
    // Degenerate range still needs one step of travel for the dual thumbs.
    return { min: steppedMin, max: steppedMin + BROWSE_PRICE_STEP }
  }
  return { min: Math.max(0, steppedMin), max: steppedMax }
}
