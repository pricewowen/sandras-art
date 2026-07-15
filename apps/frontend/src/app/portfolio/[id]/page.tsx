import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PortfolioDetailPageProps): Promise<Metadata> {
  const { id } = await params
  try {
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    if (name) return { title: name }
  } catch {
    // fall through
  }
  return { title: 'Portfolio piece' }
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  return <ArtworkListingDetailPage id={id} listing="portfolio" />
}
