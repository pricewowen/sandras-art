import ArtworkDetailView from '@/components/artwork/ArtworkDetailView'
import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToUi } from '@/lib/mappers/artwork'

interface ShopDetailPageProps {
  params: { id: string }
}

export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  let apiArtwork

  try {
    apiArtwork = await getArtworkById(params.id)
  } catch {
    return (
      <ArtworkNotFound
        title="Couldn't load piece"
        message="Check that the API is running, then try again from the shop."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  if (
    !apiArtwork ||
    apiArtwork.listingType !== 'shop' ||
    apiArtwork.shopStatus === 'sold'
  ) {
    return (
      <ArtworkNotFound
        title="Piece not available"
        message="This item may have sold or the link is incorrect."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  return <ArtworkDetailView artwork={mapArtworkToUi(apiArtwork)} variant="shop" />
}
