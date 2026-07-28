import type { UiArtwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'
import {
  BROWSE_PRICE_CEILING,
  BROWSE_PRICE_FLOOR,
  BROWSE_PRICE_STEP,
  dimValueToInches,
  hasDimensionFilter,
  hasStatusFilter,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import { toDateKey } from '@/lib/formatCreatedDate'
import { artworkSearchHaystack } from '@/lib/search/artworkSearchText'

// Client-side catalog filtering against BrowseFilters from the URL.
// Expects UiArtwork rows already mapped from API DTOs via mapArtworksToUi.
// Filtering stays in the browser so URL edits feel instant without another gateway hop.
function normalize(value: string) {
  // Lowercase trim for category and medium comparisons against filter chips.
  return value.trim().toLowerCase()
}

function inferShape(artwork: UiArtwork): 'rectangle' | 'circle' | null {
  // Prefer structured shape then infer from diameter or legacy dimensions text.
  if (artwork.shape === 'circle' || artwork.shape === 'rectangle') return artwork.shape
  if (artwork.diameter) return 'circle'
  if (artwork.width || artwork.height) return 'rectangle'
  const dims = artwork.dimensions?.toLowerCase() ?? ''
  if (/[ø⌀]|diameter/.test(dims)) return 'circle'
  if (/[x×]/.test(dims)) return 'rectangle'
  return null
}

/** Parse numeric sides from structured fields or legacy dimension strings, as inches. */
function dimensionSidesInches(artwork: UiArtwork): number[] | null {
  // Detect units even when glued to numbers ("8ft", "30cm"). `\bft\b` fails on those.
  const unitFactor = (unit?: string | null) => {
    const lower = (unit ?? '').toLowerCase()
    if (!lower) return 1
    if (lower === 'cm' || /cm\b/.test(lower) || /centimet/.test(lower)) return 1 / 2.54
    if (
      lower === 'ft' ||
      /ft\b/.test(lower) ||
      /feet\b/.test(lower) ||
      /foot\b/.test(lower)
    ) {
      return 12
    }
    // Inches or unknown unit leave the numeric value unchanged.
    return 1
  }

  // Prefer unit hints from the display string when present (legacy rows often have wrong dimUnit).
  const dimsText = artwork.dimensions?.trim() ?? ''
  const factor = unitFactor(dimsText || artwork.dimUnit)

  if (artwork.shape === 'circle' || artwork.diameter) {
    const d = Number(artwork.diameter)
    if (Number.isFinite(d) && d > 0) {
      // One side (diameter) in inches for the circle size check.
      return [d * factor]
    }
  }

  if (artwork.width || artwork.height) {
    const nums = [artwork.width, artwork.height]
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n) && n > 0)
      .map((n) => n * factor)
    if (nums.length > 0) return nums
  }

  const dimensions = dimsText
  if (!dimensions) return null

  // Prefer paired numbers with per-side units when parsing legacy dimension strings.
  const pairs = Array.from(
    dimensions.matchAll(/(\d+(?:\.\d+)?)\s*(in|inch|inches|ft|feet|foot|cm)?\b/gi),
  )
  if (pairs.length > 0) {
    const nums = pairs
      .map((match) => {
        const value = Number(match[1])
        if (!Number.isFinite(value) || value <= 0) return null
        // Per-token unit wins when present, otherwise fall back to the whole string hint.
        const unitToken = match[2] ?? dimsText
        return value * unitFactor(unitToken)
      })
      .filter((n): n is number => n != null)
    if (nums.length > 0) return nums
  }

  return null
}

function createdTime(isoDate: string): number {
  // listedAt from UI mapper is YYYY-MM-DD or full ISO from older rows.
  if (!isoDate) return 0
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

/** Piece fits within the typed size (rotation allowed for rectangles). */
function matchesDimensionFilter(artwork: UiArtwork, filters: BrowseFilters): boolean {
  if (!hasDimensionFilter(filters)) return true

  // Shape gate first then size. Rectangles may rotate so sides are sorted before compare.
  const pieceShape = inferShape(artwork)
  if (filters.dimShape) {
    // shape=rectangle|circle means only that geometry stays in the grid.
    if (pieceShape && pieceShape !== filters.dimShape) return false
    if (!pieceShape && filters.dimShape === 'circle') {
      // Legacy string without clear shape requires diameter-like text.
      if (!/[ø⌀]|diameter/i.test(artwork.dimensions ?? '')) return false
    }
    if (!pieceShape && filters.dimShape === 'rectangle') {
      // Legacy string without clear shape requires a width x height pattern.
      if (!/[x×]/i.test(artwork.dimensions ?? '')) return false
    }
  }

  const sides = dimensionSidesInches(artwork)
  if (!sides || sides.length === 0) {
    // Shape-only filter with no measurable size still matches if shape matched above.
    return filters.dimWidth == null && filters.dimHeight == null && filters.dimDiameter == null
  }

  if (filters.dimShape === 'circle' || (filters.dimDiameter != null && filters.dimShape !== 'rectangle')) {
    const limit =
      filters.dimDiameter != null
        ? dimValueToInches(filters.dimDiameter, filters.dimUnit)
        : undefined
    if (limit == null) return true
    // Longest side (diameter) must fit under the typed max diameter.
    return Math.max(...sides) <= limit + 0.01
  }

  const widthIn =
    filters.dimWidth != null ? dimValueToInches(filters.dimWidth, filters.dimUnit) : undefined
  const heightIn =
    filters.dimHeight != null ? dimValueToInches(filters.dimHeight, filters.dimUnit) : undefined

  if (widthIn != null && heightIn != null) {
    const [pieceA, pieceB] = [...sides].sort((a, b) => a - b)
    const [maxA, maxB] = [widthIn, heightIn].sort((a, b) => a - b)
    const longest = sides.length === 1 ? sides[0]! : pieceB!
    const shortest = sides.length === 1 ? sides[0]! : pieceA!
    // Rectangle may rotate so shorter piece side must fit the smaller URL limit.
    return shortest <= maxA + 0.01 && longest <= maxB + 0.01
  }

  // Single typed side becomes a max-longest-side limit.
  const limit = widthIn ?? heightIn
  if (limit == null) return true
  return Math.max(...sides) <= limit + 0.01
}

function artworkMatchesBrowseFilters(
  artwork: UiArtwork,
  filters: BrowseFilters,
  mode: ArtworkListing,
): boolean {
  // Listing type is hard. Shop pieces never appear on portfolio and the reverse.
  // Shop then filters price and status. Portfolio then filters created date range.
  if (artwork.listingType !== mode) return false

  if (filters.categories.length > 0) {
    // category= means exact match against the UiArtwork category label from mapArtworkToUi.
    const category = normalize(artwork.category)
    if (!filters.categories.some((value) => category === value)) {
      return false
    }
  }

  if (filters.mediums.length > 0) {
    const medium = normalize(artwork.medium)
    // medium= is substring match so walnut matches walnut and epoxy blends.
    if (!filters.mediums.some((value) => medium.includes(value))) return false
  }

  // Size filters mean the piece must fit within the typed max (rotation allowed).
  if (!matchesDimensionFilter(artwork, filters)) return false

  if (mode === 'shop') {
    // minPrice and maxPrice are inclusive CAD bounds on the shop grid only.
    if (filters.minPrice != null && artwork.price < filters.minPrice) return false
    if (filters.maxPrice != null && artwork.price > filters.maxPrice) return false
    // status=available|sold narrows only when exactly one status is selected.
    if (hasStatusFilter(filters) && artwork.status !== filters.statuses[0]) return false
  }

  if (mode === 'portfolio' && (filters.dateFrom || filters.dateTo)) {
    // from= and to= compare against listedAt, which came from API dateCreated via mapArtworkToUi.
    const key = toDateKey(artwork.listedAt)
    if (!key) return false
    if (filters.dateFrom && key < filters.dateFrom) return false
    if (filters.dateTo && key > filters.dateTo) return false
  }

  if (filters.queries.length > 0) {
    const haystack = artworkSearchHaystack(artwork)
    // Every q= token must appear somewhere in the haystack (AND semantics).
    if (!filters.queries.every((query) => haystack.includes(query))) return false
  }

  return true
}

// Full catalog plus BrowseFilters become a matched list. Filtering stays in the browser so URL edits feel instant.
export function filterArtworks(
  catalog: UiArtwork[],
  filters: BrowseFilters,
  mode: ArtworkListing,
): UiArtwork[] {
  const matched = catalog.filter((artwork) =>
    artworkMatchesBrowseFilters(artwork, filters, mode),
  )

  // Shop: Available above Sold, then sort. Portfolio: sort only.
  return [...matched].sort((a, b) => {
    if (mode === 'shop') {
      const aSold = a.status === 'Sold' ? 1 : 0
      const bSold = b.status === 'Sold' ? 1 : 0
      if (aSold !== bSold) return aSold - bSold
    }
    if (filters.sort === 'price-asc') return a.price - b.price
    if (filters.sort === 'price-desc') return b.price - a.price
    // Default and newest put later listedAt first. Oldest reverses that.
    const newestFirst = filters.sort !== 'oldest'
    const delta = createdTime(a.listedAt) - createdTime(b.listedAt)
    return newestFirst ? -delta : delta
  })
}

// Scan listedAt values so portfolio date inputs can clamp to real catalog bounds.
export function collectCreatedDateBounds(catalog: UiArtwork[]): {
  min?: string
  max?: string
} {
  let min: string | undefined
  let max: string | undefined

  for (const artwork of catalog) {
    const key = toDateKey(artwork.listedAt)
    if (!key) continue
    if (!min || key < min) min = key
    if (!max || key > max) max = key
  }

  return { min, max }
}

/** Shop price slider bounds from real catalog prices (stepped). */
export function collectPriceBounds(catalog: UiArtwork[]): { min: number; max: number } {
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY

  for (const artwork of catalog) {
    if (artwork.listingType !== 'shop') continue
    if (!Number.isFinite(artwork.price) || artwork.price <= 0) continue
    min = Math.min(min, artwork.price)
    max = Math.max(max, artwork.price)
  }

  // Empty or unpriced catalog falls back to the default slider range.
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: BROWSE_PRICE_FLOOR, max: BROWSE_PRICE_CEILING }
  }

  // Snap to BROWSE_PRICE_STEP so the dual-range slider lands on clean ticks.
  const steppedMin = Math.floor(min / BROWSE_PRICE_STEP) * BROWSE_PRICE_STEP
  const steppedMax = Math.ceil(max / BROWSE_PRICE_STEP) * BROWSE_PRICE_STEP
  if (steppedMax <= steppedMin) {
    return { min: steppedMin, max: steppedMin + BROWSE_PRICE_STEP }
  }
  return { min: Math.max(0, steppedMin), max: steppedMax }
}

export type BrowseFacetKey = 'category' | 'medium' | 'status' | 'shape'

/**
 * Count matches if this facet value were the only selection in its group,
 * while keeping filters from other groups.
 */
export function countBrowseFacet(
  catalog: UiArtwork[],
  filters: BrowseFilters,
  mode: ArtworkListing,
  facet: BrowseFacetKey,
  value: string,
): number {
  const next: BrowseFilters = {
    ...filters,
    categories: [...filters.categories],
    mediums: [...filters.mediums],
    queries: [...filters.queries],
    statuses: [...filters.statuses],
  }

  // Swap only the facet under test while keeping other active URL filters.
  if (facet === 'category') {
    next.categories = [value]
  } else if (facet === 'medium') {
    next.mediums = [value]
  } else if (facet === 'status') {
    next.statuses = [value as UiArtwork['status']]
  } else if (facet === 'shape') {
    // Shape chip preview clears typed size so counts reflect shape alone.
    next.dimShape = value as NonNullable<BrowseFilters['dimShape']>
    next.dimWidth = undefined
    next.dimHeight = undefined
    next.dimDiameter = undefined
  }

  return filterArtworks(catalog, next, mode).length
}
