import {
  browseQueryStringFromFilters,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types'

// Pagination helpers keep page= on catalog URLs while preserving filter query params.
// The URL stays the source of truth. Changing page= triggers useCatalogBrowse to
// refetch one gateway page (and facets) for the same BrowseFilters.
/**
 * Shared page size for customer + admin catalog grids and desk lists.
 * 12 fits common ecommerce norms and divides evenly by 2 / 3 / 4 column layouts.
 */
export const CATALOG_PAGE_SIZE = 12

export function pageFromSearchParams(params: URLSearchParams): number {
  // Missing or invalid page= falls back to 1 so grids never start on NaN.
  // One-based for the shareable URL. loadBrowseSeed converts to zero-based for Spring.
  const raw = Number(params.get('page'))
  if (!Number.isFinite(raw) || raw < 1) return 1
  // Floor drops fractional junk from hand-edited URLs.
  return Math.floor(raw)
}

// Keep filter query intact and only add page when it is not the first page.
export function hrefWithPage(
  pathname: string,
  filters: BrowseFilters,
  mode: ArtworkListing,
  page: number,
) {
  // Start from the same filter query the catalog already uses for shareable links.
  const filterQuery = browseQueryStringFromFilters(filters, mode)
  // Rebuild params so page= can be added without losing category, medium, or price filters.
  const params = new URLSearchParams(
    filterQuery.startsWith('?') ? filterQuery.slice(1) : filterQuery,
  )
  // Page 1 omits page= so default catalog URLs stay clean.
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  // Pathname is /shop, /portfolio, or an admin listings path.
  // Result goes to soft history replace from useCatalogBrowse goToPage.
  return `${pathname}${query ? `?${query}` : ''}`
}
