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
        message="It may have sold, been archived, or the link is wrong. Browse the collection for other work."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  const artwork = mapArtworkToUi(apiArtwork)

  if (isShop && artwork.listingType !== 'shop') {
    redirect(`/portfolio/${id}`)
  }

  if (!isShop && artwork.listingType === 'shop') {
    redirect(`/shop/${id}`)
  }

  const relatedArtworks = await getSimilarArtworks(artwork, 10)

  return <BrowseDetailView artwork={artwork} relatedArtworks={relatedArtworks} />
}
