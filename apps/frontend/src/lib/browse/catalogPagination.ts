import {
  browseQueryStringFromFilters,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'

/**
 * Shared page size for customer + admin catalog grids and desk lists.
 * 12 fits common ecommerce norms and divides evenly by 2 / 3 / 4 column layouts.
 */
export const CATALOG_PAGE_SIZE = 12

/** Alias for admin requests / orders (same page size site-wide). */
export const ADMIN_DESK_PAGE_SIZE = CATALOG_PAGE_SIZE

export function pageFromSearchParams(params: URLSearchParams): number {
  const raw = Number(params.get('page'))
  if (!Number.isFinite(raw) || raw < 1) return 1
  return Math.floor(raw)
}

export function hrefWithPage(
  pathname: string,
  filters: BrowseFilters,
  mode: CatalogMode,
  page: number,
) {
  const filterQuery = browseQueryStringFromFilters(filters, mode)
  const params = new URLSearchParams(
    filterQuery.startsWith('?') ? filterQuery.slice(1) : filterQuery,
  )
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return `${pathname}${query ? `?${query}` : ''}`
}
