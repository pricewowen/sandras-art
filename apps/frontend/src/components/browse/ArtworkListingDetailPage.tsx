import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import BrowseDetailView from '@/components/browse/BrowseDetailView'
import { getArtworkById } from '@/lib/api'
import { getSimilarArtworks } from '@/lib/browse/relatedArtworks'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { redirect } from 'next/navigation'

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
    // Route id → API artwork. Soft-fail shows retry copy instead of crashing the page.
    apiArtwork = await getArtworkById(id)
  } catch {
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
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="This piece may be sold, archived, or unavailable. Return to the collection to browse other work."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  const artwork = mapArtworkToUi(apiArtwork)

  // Wrong listing type for this URL → bounce to the matching shop/portfolio path.
  if (isShop && artwork.listingType !== 'shop') {
    redirect(`/portfolio/${id}`)
  }

  if (!isShop && artwork.listingType === 'shop') {
    redirect(`/shop/${id}`)
  }

  const relatedArtworks = await getSimilarArtworks(artwork, 10)

  return <BrowseDetailView artwork={artwork} relatedArtworks={relatedArtworks} />
}
