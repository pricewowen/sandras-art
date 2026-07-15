import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'

const API_PAGE_SIZE = 20

async function fetchAllByListing(listing: 'portfolio' | 'shop'): Promise<Artwork[]> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE, listing)
    const incoming = mapArtworksToUi(res.data.items)
    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))
    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return all
}

const listingCatalogPromises: Partial<Record<'portfolio' | 'shop', Promise<Artwork[]>>> = {}
let catalogPromise: Promise<Artwork[]> | null = null

/** Drop cached shop/portfolio/search catalogs after admin create/update/delete. */
export function invalidateArtworkCatalogs() {
  delete listingCatalogPromises.portfolio
  delete listingCatalogPromises.shop
  catalogPromise = null
}

/**
 * Loads a listing catalog with in-flight dedupe.
 * Shop includes sold pieces (shown last / grayed in the UI).
 * Failed loads are not cached so "Try again" can recover after the API comes back.
 */
export function loadListingCatalog(
  listing: 'portfolio' | 'shop',
  options?: { force?: boolean },
): Promise<Artwork[]> {
  if (options?.force) {
    delete listingCatalogPromises[listing]
    catalogPromise = null
  }

  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] = fetchAllByListing(listing).catch((error) => {
      delete listingCatalogPromises[listing]
      throw error
    })
  }
  return listingCatalogPromises[listing]!
}

export function loadSearchCatalog(): Promise<Artwork[]> {
  if (!catalogPromise) {
    catalogPromise = Promise.all([
      loadListingCatalog('portfolio'),
      loadListingCatalog('shop'),
    ])
      .then(([portfolio, shop]) => {
        const byId = new Map<string, Artwork>()
        for (const artwork of [...portfolio, ...shop]) {
          byId.set(artwork.id, artwork)
        }
        return Array.from(byId.values())
      })
      .catch((error) => {
        catalogPromise = null
        throw error
      })
  }

  return catalogPromise
}
