import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { getArtworkById } from '@/lib/api'
import type { Metadata } from 'next'

interface ShopDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: ShopDetailPageProps): Promise<Metadata> {
  const { id } = await params
  try {
    const artwork = await getArtworkById(id)
    const name = artwork?.title?.trim()
    if (name) return { title: name }
  } catch {
    // fall through
  }
  return { title: 'Shop piece' }
}

export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const { id } = await params
  return <ArtworkListingDetailPage id={id} listing="shop" />
}
