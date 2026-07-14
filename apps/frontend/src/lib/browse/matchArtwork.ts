import type { Artwork } from '@/types/artwork'
import {
  dimValueToInches,
  hasDimensionFilter,
  hasStatusFilter,
  toDateKey,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'

function normalize(value: string) {
  return value.trim().toLowerCase()
}

/** Parse numeric sides from strings like `24 x 36 in` or `61 x 91 cm`, as inches. */
function dimensionSidesInches(dimensions: string): number[] | null {
  const nums = dimensions.match(/[\d.]+/g)?.map(Number).filter((n) => Number.isFinite(n) && n > 0) ?? []
  if (nums.length === 0) return null

  const lower = dimensions.toLowerCase()
  let factor = 1
  if (/\bcm\b/.test(lower) || /centimet/.test(lower)) factor = 1 / 2.54
  else if (/\bft\b/.test(lower) || /\bfeet\b/.test(lower) || /\bfoot\b/.test(lower)) factor = 12

  return nums.map((n) => n * factor)
}

function createdTime(isoDate: string): number {
  if (!isoDate) return 0
  const date = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T12:00:00`)
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

/** Piece fits within the typed W×H (rotation allowed). One side = max longest side. */
function matchesDimensionFilter(artwork: Artwork, filters: BrowseFilters): boolean {
  if (!hasDimensionFilter(filters)) return true

  const sides = dimensionSidesInches(artwork.dimensions)
  if (!sides || sides.length === 0) return false

  const widthIn =
    filters.dimWidth != null ? dimValueToInches(filters.dimWidth, filters.dimUnit) : undefined
  const heightIn =
    filters.dimHeight != null ? dimValueToInches(filters.dimHeight, filters.dimUnit) : undefined

  if (widthIn != null && heightIn != null) {
    const [pieceA, pieceB] = [...sides].sort((a, b) => a - b)
    const [maxA, maxB] = [widthIn, heightIn].sort((a, b) => a - b)
    const longest = sides.length === 1 ? sides[0]! : pieceB!
    const shortest = sides.length === 1 ? sides[0]! : pieceA!
    return shortest <= maxA + 0.01 && longest <= maxB + 0.01
  }

  const limit = widthIn ?? heightIn
  if (limit == null) return true
  return Math.max(...sides) <= limit + 0.01
}

function artworkMatchesBrowseFilters(
  artwork: Artwork,
  filters: BrowseFilters,
  mode: CatalogMode,
): boolean {
  if (artwork.listingType !== mode) return false

  if (filters.categories.length > 0) {
    const category = normalize(artwork.category)
    if (!filters.categories.some((value) => category === value || category.includes(value))) {
      return false
    }
  }

  if (filters.mediums.length > 0) {
    const medium = normalize(artwork.medium)
    if (!filters.mediums.some((value) => medium.includes(value))) return false
  }

  if (!matchesDimensionFilter(artwork, filters)) return false

  if (mode === 'shop') {
    if (filters.minPrice != null && artwork.price < filters.minPrice) return false
    if (filters.maxPrice != null && artwork.price > filters.maxPrice) return false
    if (hasStatusFilter(filters) && artwork.status !== filters.statuses[0]) return false
  }

  if (mode === 'portfolio' && (filters.dateFrom || filters.dateTo)) {
    const key = toDateKey(artwork.listedAt)
    if (!key) return false
    if (filters.dateFrom && key < filters.dateFrom) return false
    if (filters.dateTo && key > filters.dateTo) return false
  }

  if (filters.queries.length > 0) {
    const haystack = [
      artwork.title,
      artwork.medium,
      artwork.category,
      artwork.dimensions,
      artwork.description ?? '',
      artwork.listedAt,
    ]
      .join(' ')
      .toLowerCase()
    if (!filters.queries.every((query) => haystack.includes(query))) return false
  }

  return true
}

export function filterArtworks(
  catalog: Artwork[],
  filters: BrowseFilters,
  mode: CatalogMode,
): Artwork[] {
  const matched = catalog.filter((artwork) =>
    artworkMatchesBrowseFilters(artwork, filters, mode),
  )

  if (mode === 'shop') {
    return [...matched].sort((a, b) => {
      const aSold = a.status === 'Sold' ? 1 : 0
      const bSold = b.status === 'Sold' ? 1 : 0
      return aSold - bSold
    })
  }

  const newestFirst = filters.sort !== 'oldest'
  return [...matched].sort((a, b) => {
    const delta = createdTime(a.listedAt) - createdTime(b.listedAt)
    return newestFirst ? -delta : delta
  })
}

export function collectCreatedDateBounds(catalog: Artwork[]): {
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
