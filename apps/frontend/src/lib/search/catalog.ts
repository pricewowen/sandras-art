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

/**
 * Loads a listing catalog with in-flight dedupe.
 * Shop includes sold pieces (shown last / grayed in the UI).
 * Failed loads are not cached so "Try again" can recover after the API comes back.
 */
export function loadListingCatalog(listing: 'portfolio' | 'shop'): Promise<Artwork[]> {
  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] = fetchAllByListing(listing).catch((error) => {
      delete listingCatalogPromises[listing]
      throw error
    })
  }
  return listingCatalogPromises[listing]!
}

/**
 * Admin catalog uses the same listing data as the public catalogs
 * (shop includes sold pieces for management).
 */
export function loadAdminCatalog(listing: 'portfolio' | 'shop'): Promise<Artwork[]> {
  return loadListingCatalog(listing)
}

let catalogPromise: Promise<Artwork[]> | null = null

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
