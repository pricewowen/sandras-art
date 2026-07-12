import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import BrowseDetailView from '@/components/browse/BrowseDetailView'
import { getArtworkById } from '@/lib/api'
import { getSimilarArtworks } from '@/lib/browse/relatedArtworks'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { redirect } from 'next/navigation'

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  let apiArtwork

  try {
    apiArtwork = await getArtworkById(id)
  } catch {
    return (
      <ArtworkNotFound
        title="Couldn't load piece"
        message="Check that the API is running, then try again from Portfolio."
        backHref="/portfolio"
        backLabel="Back to Portfolio"
      />
    )
  }

  if (!apiArtwork) {
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="This piece may have been removed or the link is incorrect."
        backHref="/portfolio"
        backLabel="Back to Portfolio"
      />
    )
  }

  const artwork = mapArtworkToUi(apiArtwork)
  if (artwork.listingType === 'shop') {
    redirect(`/shop/${id}`)
  }

  const relatedArtworks = await getSimilarArtworks(artwork, 10)

  return <BrowseDetailView artwork={artwork} relatedArtworks={relatedArtworks} />
}
