// Catalog browse loaders: one gateway page plus facets per URL (no full-inventory loop).
// URL query string is the source of truth. RSC and useCatalogBrowse both call loadBrowseSeed.
// Hop: browser or RSC, then getArtworks / getArtworkFacets (BFF /api/v1), then gateway :8082,
// then artwork-service. API items become UiArtwork via mapArtworksToUi.
// Header search uses searchArtworks separately.
// Tiny in-memory seed cache (TTL) dedupes soft filter nav and powers next-page prefetch.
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
  // URL search string used for this seed (without leading ?).
  searchKey: string
}

// Short TTL so soft filter navigations reuse the last seed without a full refetch.
const BROWSE_SEED_CACHE_TTL_MS = 45_000
// Cap entries so long browse sessions do not grow unbounded in memory.
const BROWSE_SEED_CACHE_MAX = 20

type BrowseSeedCacheEntry = {
  seed: BrowseSeedLoad
  // Wall-clock expiry. Stale entries are dropped on read.
  expiresAt: number
}

// Insertion order doubles as a simple LRU when we re-set on hit.
const browseSeedCache = new Map<string, BrowseSeedCacheEntry>()

function browseSeedCacheKey(listing: ArtworkListing, searchKey: string) {
  // Shop and portfolio can share the same query string with different listing modes.
  return `${listing}::${searchKey}`
}

/** TTL cache peek for client browse. Null when missing or expired. */
export function peekBrowseSeedCache(
  listing: ArtworkListing,
  searchKey: string,
): BrowseSeedLoad | null {
  return readBrowseSeedCache(listing, searchKey)
}

function readBrowseSeedCache(
  listing: ArtworkListing,
  searchKey: string,
): BrowseSeedLoad | null {
  const key = browseSeedCacheKey(listing, searchKey)
  const entry = browseSeedCache.get(key)
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    browseSeedCache.delete(key)
    return null
  }
  // Refresh LRU order by deleting and re-inserting the same entry.
  browseSeedCache.delete(key)
  browseSeedCache.set(key, entry)
  return entry.seed
}

/** Store a successful page + facets seed for soft filter and next-page hops. */
export function putBrowseSeedCache(listing: ArtworkListing, seed: BrowseSeedLoad) {
  writeBrowseSeedCache(listing, seed)
}

function writeBrowseSeedCache(listing: ArtworkListing, seed: BrowseSeedLoad) {
  // Do not cache soft-fail / unavailable seeds so retry always hits the network.
  if (seed.unavailable) return
  const key = browseSeedCacheKey(listing, seed.searchKey)
  browseSeedCache.delete(key)
  browseSeedCache.set(key, {
    seed,
    expiresAt: Date.now() + BROWSE_SEED_CACHE_TTL_MS,
  })
  // Evict the oldest key when over capacity.
  while (browseSeedCache.size > BROWSE_SEED_CACHE_MAX) {
    const oldest = browseSeedCache.keys().next().value
    if (oldest == null) break
    browseSeedCache.delete(oldest)
  }
}

function clearBrowseSeedCache() {
  // Called from invalidateArtworkCatalogs after admin CMS mutations.
  browseSeedCache.clear()
}

// Browser event name. Admin CMS and useSiteSearch both listen for this string.
export const ARTWORK_CATALOG_CHANGED_EVENT = 'artwork-catalog-changed'

// Drop browse caches and notify hooks after admin create, update, or delete.
export function invalidateArtworkCatalogs() {
  clearBrowseSeedCache()
  if (typeof window !== 'undefined') {
    // Header search and any listening browse hooks refetch on this event.
    window.dispatchEvent(new Event(ARTWORK_CATALOG_CHANGED_EVENT))
  }
}

// One paginated listing page from the gateway.
// Never rejects. Soft-fail returns empty items with unavailable true.
export async function loadBrowsePage(
  listing: ArtworkListing,
  filters: BrowseFilters,
  // One-based page from the shareable catalog URL.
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

// Facets for sidebar bounds and chip counts. Soft-fail returns null.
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

// Parallel page plus facets for RSC seed and client URL changes. Uses a short TTL cache.
export async function loadBrowseSeed(
  listing: ArtworkListing,
  filters: BrowseFilters,
  pageOneBased: number,
  searchKey: string,
): Promise<BrowseSeedLoad> {
  // Cache hit skips both gateway hops for this listing plus searchKey pair.
  const cached = readBrowseSeedCache(listing, searchKey)
  if (cached) return cached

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
  const seed: BrowseSeedLoad = { page, facets, unavailable, searchKey }
  writeBrowseSeedCache(listing, seed)
  return seed
}

// Warm the next catalog page into the seed cache during idle time.
// Ignores errors. Facets are reused from the current seed when present.
export function prefetchBrowseNextPage(
  listing: ArtworkListing,
  filters: BrowseFilters,
  // One-based page currently shown in the catalog grid.
  currentPageOneBased: number,
  totalPages: number,
  currentSearchKey: string,
  currentFacets: ArtworkFacets | null,
) {
  // Prefetch is browser-only. RSC seeds do not warm the next page.
  if (typeof window === 'undefined') return
  if (currentPageOneBased >= totalPages) return

  const nextPage = currentPageOneBased + 1
  // Build the next URL search key from the current filters plus page=.
  const params = new URLSearchParams(
    currentSearchKey.startsWith('?') ? currentSearchKey.slice(1) : currentSearchKey,
  )
  if (nextPage > 1) params.set('page', String(nextPage))
  else params.delete('page')
  const nextSearchKey = params.toString()

  // Already warm. Skip the idle network hop.
  if (readBrowseSeedCache(listing, nextSearchKey)) return

  const run = () => {
    void (async () => {
      try {
        const page = await loadBrowsePage(listing, filters, nextPage)
        if (page.unavailable) return
        // Reuse current facets so the sidebar stays consistent across page hops.
        writeBrowseSeedCache(listing, {
          page,
          facets: currentFacets,
          unavailable: false,
          searchKey: nextSearchKey,
        })
      } catch {
        // Prefetch is best-effort.
      }
    })()
  }

  // Prefer idle time. Fall back to a short timeout on browsers without requestIdleCallback.
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(() => run(), { timeout: 2000 })
  } else {
    window.setTimeout(run, 400)
  }
}
