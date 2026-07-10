import { getArtworks } from '@/lib/api'
import { mapArtworksToUi } from '@/lib/mappers/artwork'
import type { Artwork } from '@/types/artwork'

const API_PAGE_SIZE = 20

async function fetchAllByListing(
  listing: 'portfolio' | 'shop',
  shopStatus?: 'available',
): Promise<Artwork[]> {
  const all: Artwork[] = []
  let page = 0
  let hasMore = true

  while (hasMore) {
    const res = await getArtworks('All', page, API_PAGE_SIZE, listing, shopStatus)
    const incoming = mapArtworksToUi(res.data.items)
    const existingIds = new Set(all.map((item) => item.id))
    all.push(...incoming.filter((item) => !existingIds.has(item.id)))
    hasMore = res.data.page + 1 < res.data.totalPages
    page += 1
  }

  return all
}

const listingCatalogPromises: Partial<Record<'portfolio' | 'shop', Promise<Artwork[]>>> = {}

export function loadListingCatalog(listing: 'portfolio' | 'shop'): Promise<Artwork[]> {
  if (!listingCatalogPromises[listing]) {
    listingCatalogPromises[listing] =
      listing === 'shop' ? fetchAllByListing('shop', 'available') : fetchAllByListing('portfolio')
  }
  return listingCatalogPromises[listing]!
}

let catalogPromise: Promise<Artwork[]> | null = null

export function loadSearchCatalog(): Promise<Artwork[]> {
  if (!catalogPromise) {
    catalogPromise = Promise.all([
      loadListingCatalog('portfolio'),
      loadListingCatalog('shop'),
    ]).then(([portfolio, shop]) => {
      const byId = new Map<string, Artwork>()
      for (const artwork of [...portfolio, ...shop]) {
        byId.set(artwork.id, artwork)
      }
      return Array.from(byId.values())
    })
  }

  return catalogPromise
}
