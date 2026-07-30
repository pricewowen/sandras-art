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
  // Soft-fail metadata helper fetches getArtworkById then falls back to a generic title.
  return generateArtworkDetailMetadata(id, 'Shop piece', '/shop')
}

/**
 * Shop detail route.
 * Data hop: ArtworkListingDetailPage then getArtworkById then mapArtworkToUi then BrowseDetailView.
 * listing="shop" drives price display and the Purchase CTA.
 * Purchase checkout hop continues at /shop/[id]/purchase when the piece is Available with a price.
 */
export default async function ShopDetailPage({ params }: ShopDetailPageProps) {
  const { id } = await params
  // Shared detail loader. Redirects portfolio-only pieces away from /shop/[id].
  return <ArtworkListingDetailPage id={id} listing="shop" />
}
