// Module-level catalog cache shared by browse grids and header search.
// Each API page becomes UiArtwork via mapArtworksToUi before caching.
// loadListingCatalog feeds useCatalogBrowse. loadSearchCatalog feeds useSiteSearch.
import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { UiArtwork } from '@/types/artwork'

const API_PAGE_SIZE = 20

export type ListingCatalogLoad = {
  // UI artworks after mapArtworksToUi for one listing type.
  items: UiArtwork[]
  /** True when the gateway/artwork-service could not be reached for this listing. */
  unavailable: boolean
}

/** Browser event: catalogs were cleared after admin create/update/delete. */
export const ARTWORK_CATALOG_CHANGED_EVENT = 'artwork-catalog-changed'

// Page through the API then map each page into UI artworks until every listing row is loaded.
async function fetchAllByListing(listing: 'portfolio' | 'shop'): Promise<ListingCatalogLoad> {
  const all: UiArtwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    // getArtworks goes through the frontend API helper then gateway then artwork-service.
    const res = await getArtworks('All', page, API_PAGE_SIZE, listing)
    if (!res) {
      // Soft-fail without treating a partial page set as a complete catalog.
      return { items: all, unavailable: true }
    }
    // API page items become UI artworks for browse grids and search.
    const incoming = mapArtworksToUi(res.data.items)
    // Skip duplicate ids if the API repeats rows across pages.
    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))
    // Stop when this page index is the last totalPages entry from the service.
    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return { items: all, unavailable: false }
}

// In-flight promises so shop browse and header search share one network load.
const listingCatalogPromises: Partial<
  Record<'portfolio' | 'shop', Promise<ListingCatalogLoad>>
> = {}
// Merged portfolio plus shop list for site search only.
let catalogPromise: Promise<UiArtwork[]> | null = null

function clearCatalogCaches() {
  // Drop listing and merged caches so the next load hits the API again.
  delete listingCatalogPromises.portfolio
  delete listingCatalogPromises.shop
  catalogPromise = null
}

/** Drop cached shop/portfolio/search catalogs after admin create/update/delete. */
export function invalidateArtworkCatalogs() {
  clearCatalogCaches()
  if (typeof window !== 'undefined') {
    // Notify React hooks such as useSiteSearch to refetch into component state.
    window.dispatchEvent(new Event(ARTWORK_CATALOG_CHANGED_EVENT))
  }
}

/**
 * Loads a listing catalog with in-flight dedupe.
 * Failed loads are not cached so Try again can recover after the API comes back.
 * Never rejects and connection failures return `{ items: [], unavailable: true }`.
 */
export function loadListingCatalog(
  listing: 'portfolio' | 'shop',
  options?: { force?: boolean },
): Promise<ListingCatalogLoad> {
  if (options?.force) {
    delete listingCatalogPromises[listing]
    // Clearing one listing also drops the merged search cache.
    catalogPromise = null
  }

  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] = fetchAllByListing(listing).then(
      (result) => {
        // Never permanently cache a hard miss because services may still be starting.
        if (result.unavailable) {
          delete listingCatalogPromises[listing]
        }
        return result
      },
      () => {
        // Unexpected throw also clears the slot and returns an empty soft-fail.
        delete listingCatalogPromises[listing]
        return { items: [] as UiArtwork[], unavailable: true }
      },
    )
  }
  return listingCatalogPromises[listing]!
}

async function buildSearchCatalog(): Promise<UiArtwork[]> {
  // Load both listings in parallel for the header search universe.
  const [portfolio, shop] = await Promise.all([
    loadListingCatalog('portfolio'),
    loadListingCatalog('shop'),
  ])

  // Do not treat a partial merge as a complete catalog (one side soft-failed).
  if (portfolio.unavailable || shop.unavailable) {
    throw new Error('Search catalog incomplete')
  }

  const byId = new Map<string, UiArtwork>()
  // Later duplicate ids from shop overwrite portfolio rows with the same id.
  for (const artwork of [...portfolio.items, ...shop.items]) {
    byId.set(artwork.id, artwork)
  }
  return Array.from(byId.values())
}

/**
 * Merge portfolio and shop into one list for header search.
 * Never rejects. Incomplete or empty results are not cached so the next call retries
 * (covers service startup races and login/logout remounts).
 */
export function loadSearchCatalog(options?: { force?: boolean }): Promise<UiArtwork[]> {
  if (options?.force) {
    // Force must clear listing caches too or rebuild reuses stale shop or portfolio promises.
    clearCatalogCaches()
  }

  if (!catalogPromise) {
    catalogPromise = buildSearchCatalog()
      .then((items) => {
        // Empty means services were likely down or still booting so do not pin that forever.
        if (items.length === 0) {
          catalogPromise = null
        }
        return items
      })
      .catch(() => {
        // Incomplete merge clears the cache and returns empty for the hook to retry.
        catalogPromise = null
        return [] as UiArtwork[]
      })
  }

  return catalogPromise
}
