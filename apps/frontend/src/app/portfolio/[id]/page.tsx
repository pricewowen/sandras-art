import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function PortfolioDetailPage({ params }: PortfolioDetailPageProps) {
  const { id } = await params
  return <ArtworkListingDetailPage id={id} listing="portfolio" />
}
