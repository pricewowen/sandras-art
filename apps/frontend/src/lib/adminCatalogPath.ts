import type { ArtworkListing } from '@/types'

/** Admin catalog list paths (Listings / Works). */
// Shop listing goes to /admin/listings. Portfolio listing goes to /admin/works.
export function adminCatalogPath(listing: ArtworkListing): string {
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}
