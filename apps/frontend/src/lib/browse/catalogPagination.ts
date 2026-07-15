import {
  browseQueryStringFromFilters,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'

/** Shared page size for customer + admin shop/portfolio galleries. */
export const CATALOG_PAGE_SIZE = 15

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
  const params = new URLSearchParams(filterQuery.startsWith('?') ? filterQuery.slice(1) : filterQuery)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return `${pathname}${query ? `?${query}` : ''}`
}
