import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import BrowseDetailView from '@/components/browse/BrowseDetailView'
import { getArtworkById } from '@/lib/api'
import { getSimilarArtworks } from '@/lib/browse/relatedArtworks'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { redirect } from 'next/navigation'

// Shared detail page for /shop/[id] and /portfolio/[id].
// Data hop: route id then getArtworkById then mapArtworkToUi then BrowseDetailView.
interface ArtworkListingDetailPageProps {
  id: string
  listing: 'shop' | 'portfolio'
}

export default async function ArtworkListingDetailPage({
  id,
  listing,
}: ArtworkListingDetailPageProps) {
  const isShop = listing === 'shop'
  const backHref = isShop ? '/shop' : '/portfolio'
  const backLabel = isShop ? 'Back to Shop' : 'Back to Portfolio'

  let apiArtwork

  try {
    // Route id to API artwork. Soft fail shows retry copy instead of crashing the page.
    apiArtwork = await getArtworkById(id)
  } catch {
    // Network or server error. Show friendly not-found shell with back link.
    return (
      <ArtworkNotFound
        title="Could not load this piece"
        message="Try again in a moment or return to the collection."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  if (!apiArtwork) {
    // API returned null for missing or archived id.
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="This piece may be sold, archived, or unavailable. Return to the collection to browse other work."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  // API DTO to UI Artwork shape used by gallery cards and detail view.
  const artwork = mapArtworkToUi(apiArtwork)

  // Wrong listing type for this URL. Bounce to the matching shop or portfolio path.
  if (isShop && artwork.listingType !== 'shop') {
    redirect(`/portfolio/${id}`)
  }

  if (!isShop && artwork.listingType === 'shop') {
    redirect(`/shop/${id}`)
  }

  // Similar pieces are also mapped Artwork objects for ArtworkStrip.
  const relatedArtworks = await getSimilarArtworks(artwork, 10)

  return <BrowseDetailView artwork={artwork} relatedArtworks={relatedArtworks} />
}
