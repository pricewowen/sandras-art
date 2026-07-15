import type { ArtworkListing } from '@/types/artwork'

/** Admin catalog list paths (Listings / Works). */
export function adminCatalogPath(listing: ArtworkListing): string {
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}
