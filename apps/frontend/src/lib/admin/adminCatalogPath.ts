import type { ArtworkListing } from '@/types'

/** Admin catalog list paths (Listings / Works). */
// Shop listing goes to /admin/listings. Portfolio listing goes to /admin/works.
export function adminCatalogPath(listing: ArtworkListing): string {
  // listing comes from the artwork form or row. Desk nav uses the returned path next.
  // Keep shop and portfolio desks separate so CMS filters stay listing-scoped.
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}
