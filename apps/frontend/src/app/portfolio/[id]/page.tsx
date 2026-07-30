import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { generateArtworkDetailMetadata } from '@/lib/browse/artworkDetailMetadata'
import type { Metadata } from 'next'

// Props for the dynamic portfolio detail route segment.
interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

// Server-side tab title and Open Graph data for one portfolio piece.
export async function generateMetadata({
  params,
}: PortfolioDetailPageProps): Promise<Metadata> {
  const { id } = await params
  // Soft-fail metadata helper fetches getArtworkById then falls back to a generic title.
  return generateArtworkDetailMetadata(id, 'Portfolio piece', '/portfolio')
}

/**
 * Portfolio detail route.
 * Data hop: ArtworkListingDetailPage then getArtworkById then mapArtworkToUi then BrowseDetailView.
 * listing="portfolio" hides price and the purchase checkout hop. Commission CTA only.
 * Shop listings deep-linked here redirect to /shop/[id].
 */
export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  return <ArtworkListingDetailPage id={id} listing="portfolio" />
}
