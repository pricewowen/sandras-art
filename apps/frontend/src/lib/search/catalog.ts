// Catalog browse loaders: one gateway page plus facets per URL (no full-inventory loop).
// URL query string is the source of truth. RSC and useCatalogBrowse both call loadBrowseSeed.
// Hop: browser or RSC, then getArtworks / getArtworkFacets (BFF /api/v1), then gateway :8082,
// then artwork-service. API items become UiArtwork via mapArtworksToUi.
// Header search uses searchArtworks separately. No shared full-catalog module cache.
import { getArtworkFacets, getArtworks, type ArtworkFacets } from '@/lib/api'
import type { BrowseFilters } from '@/lib/browse/browseQuery'
import { CATALOG_PAGE_SIZE } from '@/lib/browse/catalogPagination'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { UiArtwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'

export type BrowsePageLoad = {
  // Mapped UiArtwork rows for the current URL page only.
  items: UiArtwork[]
  // Zero-based page index echoed from artwork-service.
  page: number
  size: number
  totalItems: number
  totalPages: number
  // True when the gateway soft-failed or threw. UI shows an unavailable state.
  unavailable: boolean
}

export type BrowseSeedLoad = {
  page: BrowsePageLoad
  // Sidebar chip counts and price or date bounds for the same URL filters.
  facets: ArtworkFacets | null
  unavailable: boolean
  /** URL search string used for this seed (without leading ?). */
  searchKey: string
}

/** Browser event: catalogs were cleared after admin create/update/delete. */
export const ARTWORK_CATALOG_CHANGED_EVENT = 'artwork-catalog-changed'

/** Drop browse caches / notify hooks after admin create/update/delete. */
export function invalidateArtworkCatalogs() {
  if (typeof window !== 'undefined') {
    // Header search and any listening browse hooks refetch on this event.
    window.dispatchEvent(new Event(ARTWORK_CATALOG_CHANGED_EVENT))
  }
}

/**
 * One paginated listing page from the gateway.
 * Never rejects. Soft-fail returns empty items with unavailable=true.
 */
async function loadBrowsePage(
  listing: ArtworkListing,
  filters: BrowseFilters,
  /** One-based page from the URL. */
  pageOneBased: number,
  size: number = CATALOG_PAGE_SIZE,
): Promise<BrowsePageLoad> {
  try {
    // Catalog URL page=1 becomes Spring page=0 for artwork-service.
    const page = Math.max(0, pageOneBased - 1)
    // getArtworks builds query params via browseApiParams then hits the BFF.
    const res = await getArtworks({ listing, filters, page, size })
    if (!res) {
      // Soft-fail from the API helper (network or non-OK) becomes an empty grid.
      return {
        items: [],
        page,
        size,
        totalItems: 0,
        totalPages: 0,
        unavailable: true,
      }
    }
    return {
      // ApiArtwork DTOs become UiArtwork for cards, filters, and detail links.
      items: mapArtworksToUi(res.data.items),
      page: res.data.page,
      size: res.data.size,
      totalItems: res.data.totalItems,
      totalPages: res.data.totalPages,
      unavailable: false,
    }
  } catch {
    // Unexpected throw still soft-fails so the catalog page can render.
    return {
      items: [],
      page: Math.max(0, pageOneBased - 1),
      size,
      totalItems: 0,
      totalPages: 0,
      unavailable: true,
    }
  }
}

/** Facets for sidebar bounds and chip counts. Soft-fail returns null. */
export async function loadBrowseFacets(
  listing: ArtworkListing,
  filters: BrowseFilters,
): Promise<ArtworkFacets | null> {
  try {
    // Same BrowseFilters as the page load, without page or size, for facet counts.
    return await getArtworkFacets(listing, filters)
  } catch {
    // Missing facets leave the sidebar without counts rather than breaking the grid.
    return null
  }
}

/** Parallel page + facets for RSC seed and client URL changes. */
export async function loadBrowseSeed(
  listing: ArtworkListing,
  filters: BrowseFilters,
  pageOneBased: number,
  searchKey: string,
): Promise<BrowseSeedLoad> {
  // Fetch page and facets together so one URL change yields one consistent seed.
  const [pageResult, facetsResult] = await Promise.allSettled([
    loadBrowsePage(listing, filters, pageOneBased),
    loadBrowseFacets(listing, filters),
  ])

  const page =
    pageResult.status === 'fulfilled'
      ? pageResult.value
      : {
          items: [] as UiArtwork[],
          page: Math.max(0, pageOneBased - 1),
          size: CATALOG_PAGE_SIZE,
          totalItems: 0,
          totalPages: 0,
          unavailable: true,
        }

  // Facet failure alone does not mark the whole seed unavailable.
  const facets = facetsResult.status === 'fulfilled' ? facetsResult.value : null
  const unavailable = page.unavailable

  // searchKey lets useCatalogBrowse know which URL this seed belongs to.
  return { page, facets, unavailable, searchKey }
}
