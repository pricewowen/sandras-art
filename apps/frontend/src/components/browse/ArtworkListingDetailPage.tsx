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
        message="Something went wrong while loading. Try again or browse the collection."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  if (!apiArtwork) {
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="It may have sold, been archived, the link is wrong, or the catalog is temporarily offline. Browse the collection for other work."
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
