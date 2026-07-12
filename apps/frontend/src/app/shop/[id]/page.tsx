import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'

interface ShopDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const { id } = await params
  return <ArtworkListingDetailPage id={id} listing="shop" />
}
