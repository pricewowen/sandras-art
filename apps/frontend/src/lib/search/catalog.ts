import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'

const API_PAGE_SIZE = 20

export type ListingCatalogLoad = {
  items: Artwork[]
  /** True when the gateway/artwork-service could not be reached. */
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
 * Shop includes sold pieces shown last or grayed in the UI.
 * Failed loads are not cached so Try again can recover after the API comes back.
 * Never rejects — connection failures return `{ items: [], unavailable: true }`.
 */
export function loadListingCatalog(
  listing: 'portfolio' | 'shop',
  options?: { force?: boolean },
): Promise<ListingCatalogLoad> {
  if (options?.force) {
    delete listingCatalogPromises[listing]
    catalogPromise = null
  }

  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] = fetchAllByListing(listing).then(
      (result) => {
        if (result.unavailable) {
          delete listingCatalogPromises[listing]
        }
        return result
      },
      () => {
        // Absolute last resort — still never reject to callers.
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

// Merge portfolio and shop into one list keyed by id for header search.
// Never rejects — returns [] while services are still starting.
export function loadSearchCatalog(): Promise<Artwork[]> {
  if (!catalogPromise) {
    catalogPromise = Promise.all([
      loadListingCatalog('portfolio'),
      loadListingCatalog('shop'),
    ])
      .then(([portfolio, shop]) => {
        if (portfolio.unavailable && shop.unavailable) {
          catalogPromise = null
          return [] as Artwork[]
        }
        const byId = new Map<string, Artwork>()
        for (const artwork of [...portfolio.items, ...shop.items]) {
          byId.set(artwork.id, artwork)
        }
        return Array.from(byId.values())
      })
      .catch(() => {
        catalogPromise = null
        return [] as Artwork[]
      })
  }

  return catalogPromise
}
