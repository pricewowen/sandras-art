import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'

const API_PAGE_SIZE = 20

export type ListingCatalogLoad = {
  items: Artwork[]
  /** True when the gateway/artwork-service could not be reached for this listing. */
  unavailable: boolean
}

// Page through the API then map each page into UI artworks until every listing row is loaded.
async function fetchAllByListing(listing: 'portfolio' | 'shop'): Promise<ListingCatalogLoad> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE, listing)
    if (!res) {
      // Soft-fail without throwing. Keep any pages already loaded.
      return { items: all, unavailable: all.length === 0 }
    }
    const incoming = mapArtworksToUi(res.data.items)
    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))
    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return { items: all, unavailable: false }
}

// In-flight promises so shop browse and header search share one network load.
const listingCatalogPromises: Partial<
  Record<'portfolio' | 'shop', Promise<ListingCatalogLoad>>
> = {}
let catalogPromise: Promise<Artwork[]> | null = null

/** Drop cached shop/portfolio/search catalogs after admin create/update/delete. */
export function invalidateArtworkCatalogs() {
  delete listingCatalogPromises.portfolio
  delete listingCatalogPromises.shop
  catalogPromise = null
}

/**
 * Loads a listing catalog with in-flight dedupe.
 * Failed loads are not cached so Try again can recover after the API comes back.
 * Never rejects — connection failures return `{ items: [], unavailable: true }`.
 */
export function loadListingCatalog(
  listing: 'portfolio' | 'shop',
  options?: { force?: boolean },
): Promise<ListingCatalogLoad> {
  if (options?.force) {
    delete listingCatalogPromises[listing]
    // Keep search cache until a full search reload; clearing only this listing
    // lets search rebuild from fresh listing data on the next loadSearchCatalog.
    catalogPromise = null
  }

  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] = fetchAllByListing(listing).then(
      (result) => {
        // Never permanently cache a hard miss — services may still be starting.
        if (result.unavailable) {
          delete listingCatalogPromises[listing]
        }
        return result
      },
      () => {
        delete listingCatalogPromises[listing]
        return { items: [] as Artwork[], unavailable: true }
      },
    )
  }
  return listingCatalogPromises[listing]!
}

/** Convenience for callers that only need artwork rows. */
export async function loadListingCatalogItems(
  listing: 'portfolio' | 'shop',
  options?: { force?: boolean },
): Promise<Artwork[]> {
  const result = await loadListingCatalog(listing, options)
  return result.items
}

async function buildSearchCatalog(): Promise<Artwork[]> {
  const [portfolio, shop] = await Promise.all([
    loadListingCatalog('portfolio'),
    loadListingCatalog('shop'),
  ])

  const byId = new Map<string, Artwork>()
  for (const artwork of [...portfolio.items, ...shop.items]) {
    byId.set(artwork.id, artwork)
  }
  return Array.from(byId.values())
}

/**
 * Merge portfolio and shop into one list for header search.
 * Never rejects. Empty or incomplete results are not cached so the next call retries
 * (covers service startup races and login/logout remounts).
 */
export function loadSearchCatalog(options?: { force?: boolean }): Promise<Artwork[]> {
  if (options?.force) {
    catalogPromise = null
  }

  if (!catalogPromise) {
    catalogPromise = buildSearchCatalog()
      .then((items) => {
        // Empty means services were likely down or still booting — do not pin that forever.
        if (items.length === 0) {
          catalogPromise = null
        }
        return items
      })
      .catch(() => {
        catalogPromise = null
        return [] as Artwork[]
      })
  }

  return catalogPromise
}
