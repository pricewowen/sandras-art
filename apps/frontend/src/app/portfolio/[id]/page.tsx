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
  return generateArtworkDetailMetadata(id, 'Portfolio piece')
}

// Portfolio detail uses shared loader. getArtworkById calls mapArtworkToUi, then BrowseDetailView renders the result.
export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  // listing="portfolio" drives copy, CTAs, and availability rules in the shared component.
  return <ArtworkListingDetailPage id={id} listing="portfolio" />
}
