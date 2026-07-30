import type { ArtworkListing } from '@/types'

// Map artwork listing type to the matching admin CMS list path.
// Shop listing goes to /admin/listings. Portfolio listing goes to /admin/works.
export function adminCatalogPath(listing: ArtworkListing): string {
  // listing comes from the artwork form or row. Desk nav and post-save redirects use this path next.
  // Keep shop and portfolio desks separate so CMS filters stay listing-scoped.
  return listing === 'shop' ? '/admin/listings' : '/admin/works'
}
