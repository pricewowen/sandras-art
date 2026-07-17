/**
 * Catalog URLs:
 *   /shop?medium=walnut&minPrice=1500&maxPrice=2500&shape=rectangle&w=24&h=36&unit=in
 *   /shop?shape=circle&d=48&unit=in
 *   /portfolio?from=2023-01-01&to=2024-12-31&sort=oldest&category=wall-art
 *   /admin/listings?status=available  (admin listings availability filter)
 */

import type { ArtworkDimUnit, ArtworkListing, ArtworkShape } from '@/types'
import type { ArtworkStatus } from '@/types/artwork'

export type CatalogSort = 'newest' | 'oldest'
export type DimShapeFilter = ArtworkShape

export interface BrowseFilters {
  categories: string[]
  mediums: string[]
  /** rectangle | circle drives which size inputs apply */
  dimShape?: DimShapeFilter
  /** Max width in the selected unit. Piece must fit within the typed size */
  dimWidth?: number
  /** Max height in the selected unit. Piece must fit within the typed size */
  dimHeight?: number
  /** Max diameter for circular pieces */
  dimDiameter?: number
  dimUnit: ArtworkDimUnit
  minPrice?: number
  maxPrice?: number
  /** Portfolio: created-on or after (YYYY-MM-DD) */
  dateFrom?: string
  /** Portfolio: created-on or before (YYYY-MM-DD) */
  dateTo?: string
  /** Portfolio: sort by created date */
  sort?: CatalogSort
  queries: string[]
  /**
   * Shop availability: Available / Sold.
   * Empty or both selected means show all. A single value filters to that status.
   */
  statuses: ArtworkStatus[]
}

export const BROWSE_CATEGORY_OPTIONS: { value: string; label: string }[] = [
  { value: 'wall art', label: 'Wall Art' },
  { value: 'tables', label: 'Tables' },
]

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

export const BROWSE_STATUS_OPTIONS: { value: ArtworkStatus; label: string }[] = [
  { value: 'Available', label: 'Available' },
  { value: 'Sold', label: 'Sold' },
]

export const BROWSE_SHAPE_OPTIONS: { value: DimShapeFilter; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Round' },
]

export const DIM_UNIT_OPTIONS: { value: ArtworkDimUnit; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
  { value: 'ft', label: 'ft' },
]

export const CATALOG_SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
]

// Typed size inputs become inches so matching can compare pieces in one unit.
export function dimValueToInches(value: number, unit: ArtworkDimUnit): number {
  if (unit === 'cm') return value / 2.54
  if (unit === 'ft') return value * 12
  return value
}

export function hasDimensionFilter(filters: BrowseFilters): boolean {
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

export const BROWSE_PRICE_FLOOR = 1000
export const BROWSE_PRICE_CEILING = 5000
export const BROWSE_PRICE_STEP = 50

export function emptyBrowseFilters(): BrowseFilters {
  return {
    categories: [],
    mediums: [],
    dimUnit: 'in',
    queries: [],
    statuses: [],
  }
}

function parseOptionalDim(value: string | null): number | undefined {
  if (!value) return undefined
  const n = Number(value)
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
  return value.trim().toLowerCase().replace(/_/g, '-').replace(/\s+/g, '-')
}

function splitParamValues(params: URLSearchParams, key: string): string[] {
  return params
    .getAll(key)
    .flatMap((value) => value.split(','))
    .map((value) => value.trim())
    .filter(Boolean)
}

function categoryValue(param: string) {
  const normalized = normalizeParam(param)
  if (normalized === 'wall-art' || normalized === 'wallart') return 'wall art'
  if (normalized === 'tables' || normalized === 'table') return 'tables'
  return normalized.replace(/-/g, ' ')
}

function categoryUrlValue(value: string) {
  return value === 'wall art' ? 'wall-art' : value
}

function parseOptionalInt(value: string | null): number | undefined {
  if (!value) return undefined
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined
}

/** Accepts YYYY-MM-DD only. */
function parseDateParam(value: string | null): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return undefined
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
  if (statuses.length !== 1) return []
  return statuses
}

function uniqueSorted(values: string[]) {
  return Array.from(new Set(values)).sort()
}

function catalogBasePath(mode: ArtworkListing): string {
  return mode === 'shop' ? '/shop' : '/portfolio'
}

// Catalog query string → BrowseFilters. Shop keeps price/status portfolio keeps date range.
export function filtersFromBrowseSearchParams(
  params: URLSearchParams,
  mode: ArtworkListing = 'shop',
): BrowseFilters {
  const sortRaw = normalizeParam(params.get('sort') ?? '')
  const sort: CatalogSort | undefined =
    sortRaw === 'newest' || sortRaw === 'oldest' ? sortRaw : undefined

  const dimShape = parseDimShape(params.get('shape'))
  const dimWidth = parseOptionalDim(params.get('w'))
  const dimHeight = parseOptionalDim(params.get('h'))
  const dimDiameter = parseOptionalDim(params.get('d'))
  const dimUnit = parseDimUnit(params.get('unit'))
  const hasDims =
    dimShape != null || dimWidth != null || dimHeight != null || dimDiameter != null

  const filters: BrowseFilters = {
    categories: uniqueSorted(splitParamValues(params, 'category').map(categoryValue)),
    mediums: uniqueSorted(
      splitParamValues(params, 'medium').map((value) => normalizeParam(value).replace(/-/g, ' ')),
    ),
    dimUnit: hasDims ? dimUnit : 'in',
    queries: uniqueSorted(
      splitParamValues(params, 'q').map((value) => value.trim().toLowerCase()).filter(Boolean),
    ),
    statuses: mode === 'shop' ? parseStatuses(params) : [],
  }

  if (dimShape) filters.dimShape = dimShape
  if (dimWidth != null) filters.dimWidth = dimWidth
  if (dimHeight != null) filters.dimHeight = dimHeight
  if (dimDiameter != null) filters.dimDiameter = dimDiameter

  if (mode === 'shop') {
    filters.minPrice = parseOptionalInt(params.get('minPrice'))
    filters.maxPrice = parseOptionalInt(params.get('maxPrice'))
    filters.sort = sort
  } else {
    filters.dateFrom = parseDateParam(params.get('from'))
    filters.dateTo = parseDateParam(params.get('to'))
    filters.sort = sort
  }

  return filters
}

// BrowseFilters → shareable query string. Defaults like newest sort and inches stay off the URL.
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
  if (filters.dimShape !== 'circle') {
    if (filters.dimWidth != null) params.set('w', String(filters.dimWidth))
    if (filters.dimHeight != null) params.set('h', String(filters.dimHeight))
  }
  if (filters.dimShape !== 'rectangle' && filters.dimDiameter != null) {
    params.set('d', String(filters.dimDiameter))
  }
  if (hasDimensionFilter(filters) && filters.dimUnit && filters.dimUnit !== 'in') {
    params.set('unit', filters.dimUnit)
  }

  if (mode === 'shop') {
    if (filters.minPrice != null) params.set('minPrice', String(filters.minPrice))
    if (filters.maxPrice != null) params.set('maxPrice', String(filters.maxPrice))
    if (hasStatusFilter(filters)) {
      params.set('status', filters.statuses[0]!.toLowerCase())
    }
    if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort)
  } else {
    if (filters.dateFrom) params.set('from', filters.dateFrom)
    if (filters.dateTo) params.set('to', filters.dateTo)
    if (filters.sort && filters.sort !== 'newest') params.set('sort', filters.sort)
  }

  const queries = uniqueSorted(filters.queries)
  if (queries.length > 0) params.set('q', queries.join(','))

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function catalogHref(
  mode: ArtworkListing,
  filters: BrowseFilters = emptyBrowseFilters(),
): string {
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
  return normalizeBrowseQueryString(a, mode) === normalizeBrowseQueryString(b, mode)
}

export function filtersHaveActive(filters: BrowseFilters, mode: ArtworkListing = 'shop'): boolean {
  const shared = Boolean(
    filters.categories.length ||
      filters.mediums.length ||
      hasDimensionFilter(filters) ||
      filters.queries.length,
  )

  if (mode === 'shop') {
    return (
      shared ||
      filters.minPrice != null ||
      filters.maxPrice != null ||
      hasStatusFilter(filters) ||
      Boolean(filters.sort && filters.sort !== 'newest')
    )
  }

  return (
    shared ||
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    Boolean(filters.sort && filters.sort !== 'newest')
  )
}

// Header search text lands on /shop?q=… so browse can filter without a separate search page.
export function browseHrefFromQuery(query: string): string {
  const trimmed = query.trim()
  if (!trimmed) return catalogHref('shop')

  return catalogHref('shop', {
    ...emptyBrowseFilters(),
    queries: [trimmed.toLowerCase()],
  })
}
