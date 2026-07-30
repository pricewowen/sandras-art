/**
 * Catalog URL parse and serialize. The shareable query string is the source of truth.
 * Examples:
 *   /shop?medium=walnut&minPrice=1500&maxPrice=2500&shape=rectangle&w=24&h=36&unit=in
 *   /shop?shape=circle&d=48&unit=in
 *   /portfolio?from=2023-01-01&to=2024-12-31&sort=oldest&category=wall-art
 *   /admin/listings?status=available  (admin listings availability filter)
 *
 * Query params become BrowseFilters. Live matching and paging run on artwork-service
 * via GET /artworks and GET /artworks/facets (see browseApiParams.ts and catalog.ts).
 * Browse filters live in the URL. Server page and facets own matching.
 * Client-side full-catalog match helpers were removed from this path.
 */

import type { ArtworkDimUnit, ArtworkListing, ArtworkShape } from '@/types'
import type { ArtworkStatus } from '@/types/artwork'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'

export type CatalogSort = 'newest' | 'oldest' | 'price-asc' | 'price-desc'
export type DimShapeFilter = ArtworkShape

// In-memory filter state mirrored to and from catalog URL query params.
export interface BrowseFilters {
  // Category chip values such as wall art and tables.
  categories: string[]
  // Medium chip values such as walnut. Substring match on the gateway medium filter.
  mediums: string[]
  /** Rectangle or circle drives which size inputs apply. */
  dimShape?: DimShapeFilter
  /** Max width in the selected unit. Piece must fit within the typed size. */
  dimWidth?: number
  /** Max height in the selected unit. Piece must fit within the typed size. */
  dimHeight?: number
  /** Max diameter for circular pieces. */
  dimDiameter?: number
  // Unit for w, h, and d. Default inches stays off the shareable URL.
  dimUnit: ArtworkDimUnit
  // Inclusive CAD price floor for shop catalogs.
  minPrice?: number
  // Inclusive CAD price ceiling for shop catalogs.
  maxPrice?: number
  /** Portfolio listed-on or after date as YYYY-MM-DD. */
  dateFrom?: string
  /** Portfolio listed-on or before date as YYYY-MM-DD. */
  dateTo?: string
  /** Sort key. Newest is the default and stays off the URL. */
  sort?: CatalogSort
  // Free-text tokens from q= after searchQueryTokens split.
  queries: string[]
  /**
   * Shop availability: Available or Sold.
   * Empty or both selected means show all. A single value filters to that status.
   */
  statuses: ArtworkStatus[]
}

// Filter sheet category chips. Values are lowercase for matching UI category labels.
export const BROWSE_CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'wall art', label: 'Wall Art' },
  { value: 'tables', label: 'Tables' },
]

// Medium chips. Substring match on the gateway so blends still hit.
export const BROWSE_MEDIUM_OPTIONS: { value: string; label: string }[] = [
  { value: 'walnut', label: 'Walnut' },
  { value: 'oak', label: 'Oak' },
  { value: 'birch', label: 'Birch' },
  { value: 'maple', label: 'Maple' },
  { value: 'cedar', label: 'Cedar' },
  { value: 'ash', label: 'Ash' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'epoxy', label: 'Epoxy' },
]

// Shop-only availability chips. Exactly one selected status narrows the grid.
export const BROWSE_STATUS_OPTIONS: { value: ArtworkStatus; label: string }[] = [
  { value: 'Available', label: 'Available' },
  { value: 'Sold', label: 'Sold' },
]

// Shape chips drive which size inputs (w/h vs d) appear in the filter sheet.
export const BROWSE_SHAPE_OPTIONS: { value: DimShapeFilter; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

// Unit select for size filters. Default inches stays off the URL.
export const DIM_UNIT_OPTIONS: { value: ArtworkDimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

const CATALOG_SORT_OPTIONS: {
  value: CatalogSort
  label: string
  modes?: ArtworkListing[]
}[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price-asc', label: 'Price: low to high', modes: ['shop'] },
  { value: 'price-desc', label: 'Price: high to low', modes: ['shop'] },
]

export function catalogSortOptionsForMode(mode: ArtworkListing) {
  // Price sorts only appear on shop catalog URLs.
  return CATALOG_SORT_OPTIONS.filter((option) => !option.modes || option.modes.includes(mode))
}

function parseCatalogSort(
  value: string | null | undefined,
  mode: ArtworkListing,
): CatalogSort | undefined {
  const normalized = normalizeParam(value ?? '')
  if (normalized === 'newest' || normalized === 'oldest') return normalized
  // Price sort tokens are ignored on portfolio routes.
  if (mode === 'shop' && (normalized === 'price-asc' || normalized === 'price-desc')) {
    return normalized
  }
  return undefined
}

// Typed size inputs become inches so matching can compare pieces in one unit.
function hasDimensionFilter(filters: BrowseFilters): boolean {
  // Any shape or size field counts as an active size filter for badges and URL unit.
  return (
    filters.dimShape != null ||
    filters.dimWidth != null ||
    filters.dimHeight != null ||
    filters.dimDiameter != null
  )
}

/** True when status filter narrows results (exactly one status selected). */
export function hasStatusFilter(filters: BrowseFilters): boolean {
  return filters.statuses.length === 1
}

// Fallback shop slider bounds when the catalog has no priced pieces yet.
export const BROWSE_PRICE_FLOOR = 1000
export const BROWSE_PRICE_CEILING = 5000
export const BROWSE_PRICE_STEP = 50

export function emptyBrowseFilters(): BrowseFilters {
  // Default unit is inches until the user adds a size filter to the URL.
  return {
    categories: [],
    mediums: [],
    dimUnit: 'in',
    queries: [],
    statuses: [],
  }
}

export function parseBrowseDim(value: string | null | undefined): number | undefined {
  // Positive finite numbers round to two decimals for w, h, and d query params.
  const trimmed = value?.trim()
  if (!trimmed) return undefined
  const n = Number(trimmed)
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : undefined
}

function parseDimUnit(value: string | null): ArtworkDimUnit {
  const normalized = normalizeParam(value ?? '')
  if (normalized === 'cm' || normalized === 'ft' || normalized === 'in') return normalized
  return 'in'
}

function parseDimShape(value: string | null): DimShapeFilter | undefined {
  const normalized = normalizeParam(value ?? '')
  if (normalized === 'rectangle' || normalized === 'circle') return normalized
  return undefined
}

function normalizeParam(value: string) {
  // Lowercase hyphen form so wall_art and wall-art parse the same.
  return value.trim().toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-')
}

function splitParamValues(params: URLSearchParams, key: string): string[] {
  // Supports repeated keys and comma joined lists in one query string.
  return params
    .getAll(key)
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean)
}

function categoryValue(param: string) {
  // URL wall-art becomes internal wall art for filter matching.
  const normalized = normalizeParam(param)
  if (normalized === 'wall-art' || normalized === 'wallart') return 'wall art'
  if (normalized === 'tables' || normalized === 'table') return 'tables'
  return normalized.replace(/-/g, ' ')
}

function categoryUrlValue(value: string) {
  // Serialize wall art back to wall-art for shareable links.
  return value === 'wall art' ? 'wall-art' : value
}

function parseOptionalInt(value: string | null): number | undefined {
  // Non-negative integers for minPrice and maxPrice query params.
  if (!value) return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined
}

/** Accepts YYYY-MM-DD only. */
function parseDateParam(value: string | null): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined
  // Noon local validates the calendar day without timezone shift.
  const date = new Date(`${trimmed}T12:00:00`)
  if (!Number.isFinite(date.getTime())) return undefined
  return trimmed
}

// URL status=available|sold keeps a filter only when exactly one value is present.
function parseStatuses(params: URLSearchParams): ArtworkStatus[] {
  const values = uniqueSorted(
    splitParamValues(params, 'status').map((value) => normalizeParam(value)),
  )
  const statuses: ArtworkStatus[] = []
  if (values.includes('available')) statuses.push('Available')
  if (values.includes('sold')) statuses.push('Sold')
  // Both or neither selected means show all shop pieces.
  if (statuses.length !== 1) return []
  return statuses
}

function uniqueSorted(values: string[]) {
  // Stable unique lists keep filter chip state and URL round-trips predictable.
  return Array.from(new Set(values)).sort()
}

function catalogBasePath(mode: ArtworkListing): string {
  return mode === 'shop' ? '/shop' : '/portfolio'
}

// Turns a catalog query string into BrowseFilters. Shop keeps price and status. Portfolio keeps date range.
// Called from RSC catalog pages and useCatalogBrowse whenever the URL search string changes.
export function filtersFromBrowseSearchParams(
  params: URLSearchParams,
  mode: ArtworkListing = 'shop',
): BrowseFilters {
  const sort = parseCatalogSort(params.get('sort'), mode)

  const dimShape = parseDimShape(params.get('shape'))
  const dimWidth = parseBrowseDim(params.get('w'))
  const dimHeight = parseBrowseDim(params.get('h'))
  const dimDiameter = parseBrowseDim(params.get('d'))
  const dimUnit = parseDimUnit(params.get('unit'))
  const hasDims =
    dimShape != null || dimWidth != null || dimHeight != null || dimDiameter != null

  // Base filters shared by shop and portfolio catalog routes.
  const filters: BrowseFilters = {
    categories: uniqueSorted(splitParamValues(params, 'category').map(categoryValue)),
    mediums: uniqueSorted(
      splitParamValues(params, 'medium').map((value) => normalizeParam(value).replace(/-/g, ' ')),
    ),
    // Without size params, keep default inches and omit unit from later serialization.
    dimUnit: hasDims ? dimUnit : 'in',
    queries: uniqueSorted(
      splitParamValues(params, 'q')
        .flatMap((value) => value.trim().toLowerCase().split(/\s+/))
        .filter(Boolean),
    ),
    // Portfolio ignores status= even if present on a pasted URL.
    statuses: mode === 'shop' ? parseStatuses(params) : [],
  }

  if (dimShape) filters.dimShape = dimShape
  if (dimWidth != null) filters.dimWidth = dimWidth
  if (dimHeight != null) filters.dimHeight = dimHeight
  if (dimDiameter != null) filters.dimDiameter = dimDiameter
  filters.sort = sort

  if (mode === 'shop') {
    // Shop URLs carry price range and availability status.
    filters.minPrice = parseOptionalInt(params.get('minPrice'))
    filters.maxPrice = parseOptionalInt(params.get('maxPrice'))
  } else {
    // Portfolio URLs carry created date range instead of price or status.
    filters.dateFrom = parseDateParam(params.get('from'))
    filters.dateTo = parseDateParam(params.get('to'))
  }

  return filters
}

// Turns BrowseFilters into a shareable query string. Defaults like newest sort and inches stay off the URL.
// Result goes back onto /shop or /portfolio so the next loadBrowseSeed sees the same filters.
export function browseQueryStringFromFilters(
  filters: BrowseFilters,
  mode: ArtworkListing = 'shop',
): string {
  const params = new URLSearchParams()

  const categories = uniqueSorted(filters.categories.map(categoryUrlValue))
  if (categories.length > 0) params.set('category', categories.join(','))

  const mediums = uniqueSorted(filters.mediums)
  if (mediums.length > 0) params.set('medium', mediums.join(','))

  if (filters.dimShape) params.set('shape', filters.dimShape)
  // Rectangle uses w and h. Circle uses d. Omit unrelated size keys.
  if (filters.dimShape !== 'circle') {
    if (filters.dimWidth != null) params.set('w', String(filters.dimWidth))
    if (filters.dimHeight != null) params.set('h', String(filters.dimHeight))
  }
  if (filters.dimShape !== 'rectangle' && filters.dimDiameter != null) {
    params.set('d', String(filters.dimDiameter))
  }
  if (hasDimensionFilter(filters) && filters.dimUnit && filters.dimUnit !== 'in') {
    // Default inches stay off the URL to keep links short.
    params.set('unit', filters.dimUnit)
  }

  if (mode === 'shop') {
    if (filters.minPrice != null) params.set('minPrice', String(filters.minPrice))
    if (filters.maxPrice != null) params.set('maxPrice', String(filters.maxPrice))
    if (hasStatusFilter(filters)) {
      params.set('status', filters.statuses[0]!.toLowerCase())
    }
  } else {
    if (filters.dateFrom) params.set('from', filters.dateFrom)
    if (filters.dateTo) params.set('to', filters.dateTo)
  }

  // Newest is the default sort so it stays off shareable links.
  if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort)

  const queries = uniqueSorted(filters.queries)
  // q= tokens become browse text filters on the catalog grid.
  if (queries.length > 0) params.set('q', queries.join(','))

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function catalogHref(
  mode: ArtworkListing,
  filters: BrowseFilters = emptyBrowseFilters(),
): string {
  // Full path plus filter query for shareable shop or portfolio links.
  return `${catalogBasePath(mode)}${browseQueryStringFromFilters(filters, mode)}`
}

// Round-trip through parse then serialize so equivalent URLs compare equal.
function normalizeBrowseQueryString(query: string, mode: ArtworkListing = 'shop'): string {
  const raw = query.startsWith('?') ? query.slice(1) : query
  return browseQueryStringFromFilters(
    filtersFromBrowseSearchParams(new URLSearchParams(raw), mode),
    mode,
  )
}

export function browseQueriesEqual(a: string, b: string, mode: ArtworkListing = 'shop'): boolean {
  // Used when deciding whether router.replace would be a no-op.
  return normalizeBrowseQueryString(a, mode) === normalizeBrowseQueryString(b, mode)
}

export function filtersHaveActive(filters: BrowseFilters, mode: ArtworkListing = 'shop'): boolean {
  return countActiveBrowseFilters(filters, mode) > 0
}

/** Count active filters for badges. Sort can be excluded (mobile sheet chip count). */
export function countActiveBrowseFilters(
  filters: BrowseFilters,
  mode: ArtworkListing = 'shop',
  options?: { excludeSort?: boolean },
): number {
  let count = 0
  count += filters.categories.length
  count += filters.mediums.length
  count += filters.queries.length
  // Size counts as one active filter even when several size fields are set.
  if (hasDimensionFilter(filters)) count += 1
  if (!options?.excludeSort && filters.sort && filters.sort !== 'newest') count += 1

  if (mode === 'shop') {
    if (hasStatusFilter(filters)) count += 1
    if (filters.minPrice != null || filters.maxPrice != null) count += 1
  } else {
    if (filters.dateFrom || filters.dateTo) count += 1
  }

  return count
}

// Header search text lands on /shop or /portfolio with q= tokens so browse can filter without a separate search page.
export function browseHrefFromQuery(
  query: string,
  mode: ArtworkListing = 'shop',
): string {
  const trimmed = query.trim()
  if (!trimmed) return catalogHref(mode)

  // Tokens from the header search box become the only active browse filters.
  return catalogHref(mode, {
    ...emptyBrowseFilters(),
    queries: searchQueryTokens(trimmed),
  })
}

/** Infer shop vs portfolio from the current route for header search. */
export function listingModeFromPathname(pathname: string): ArtworkListing {
  if (pathname === '/portfolio' || pathname.startsWith('/portfolio/')) return 'portfolio'
  // Shop, home, and other routes default to shop for See all results links.
  return 'shop'
}
