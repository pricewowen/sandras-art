import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { generateArtworkDetailMetadata } from '@/lib/browse/artworkDetailMetadata'
import type { Metadata } from 'next'

interface ShopDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: ShopDetailPageProps): Promise<Metadata> {
  const { id } = await params
  return generateArtworkDetailMetadata(id, 'Shop piece')
}

export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const { id } = await params
  // /shop/[id] → shared detail loader with listing="shop".
  return <ArtworkListingDetailPage id={id} listing="shop" />
}
