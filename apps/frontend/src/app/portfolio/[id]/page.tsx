import ArtworkDetailView from '@/components/artwork/ArtworkDetailView'
import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToUi } from '@/lib/mappers/artwork'

interface ArtworkDetailPageProps {
  params: { id: string }
}

export default async function ArtworkDetailPage({ params }: ArtworkDetailPageProps) {
  let apiArtwork

  try {
    apiArtwork = await getArtworkById(params.id)
  } catch {
    return (
      <ArtworkNotFound
        title="Couldn't load artwork"
        message="Check that the API is running, then try again from the portfolio."
        backHref="/portfolio"
        backLabel="Back to Portfolio"
      />
    )
  }

  if (!apiArtwork || apiArtwork.listingType !== 'portfolio') {
    return (
      <ArtworkNotFound
        title="Artwork not found"
        message="This piece may have been removed or the link is incorrect."
        backHref="/portfolio"
        backLabel="Back to Portfolio"
      />
    )
  }

  return <ArtworkDetailView artwork={mapArtworkToUi(apiArtwork)} variant="portfolio" />
}
