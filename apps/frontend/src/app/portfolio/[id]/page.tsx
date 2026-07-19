import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { generateArtworkDetailMetadata } from '@/lib/browse/artworkDetailMetadata'
import type { Metadata } from 'next'

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PortfolioDetailPageProps): Promise<Metadata> {
  const { id } = await params
  return generateArtworkDetailMetadata(id, 'Portfolio piece')
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  // /portfolio/[id] → shared detail loader with listing="portfolio".
  return <ArtworkListingDetailPage id={id} listing="portfolio" />
}
