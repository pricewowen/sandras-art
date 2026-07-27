import ArtworkListingDetailPage from '@/components/browse/ArtworkListingDetailPage'
import { generateArtworkDetailMetadata } from '@/lib/browse/artworkDetailMetadata'
import type { Metadata } from 'next'

// Props for the dynamic shop detail route segment.
interface ShopDetailPageProps {
  params: Promise<{ id: string }>
}

// Server-side tab title and Open Graph data for one shop listing.
export async function generateMetadata({
  params,
}: ShopDetailPageProps): Promise<Metadata> {
  const { id } = await params
  return generateArtworkDetailMetadata(id, 'Shop piece')
}

// Shop detail uses shared loader. getArtworkById calls mapArtworkToUi, then BrowseDetailView renders the result.
export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const { id } = await params
  // listing="shop" drives price display, purchase CTA, and shop-specific copy.
  return <ArtworkListingDetailPage id={id} listing="shop" />
}
