import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import BrowseDetailView from '@/components/browse/BrowseDetailView'
import { getArtworkById } from '@/lib/api'
import { getSimilarArtworks } from '@/lib/browse/relatedArtworks'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { notFound, redirect } from 'next/navigation'

// Shared detail page for /shop/[id] and /portfolio/[id].
// Data hop: route id then getArtworkById (api.ts, artwork-service) then mapArtworkToUi then BrowseDetailView.
// listing prop is the URL context. Mapped listingType must match or we redirect.
// Shop Available pieces expose Purchase, which hops to /shop/[id]/purchase then Stripe Checkout.
// Related strip soft-loads similar mapped UiArtwork[] and is not part of catalog URL facets.
interface ArtworkListingDetailPageProps {
  // Artwork id from the dynamic route segment.
  id: string
  // Which catalog URL mounted this page. Shop shows price and purchase. Portfolio does not.
  listing: 'shop' | 'portfolio'
}

export default async function ArtworkListingDetailPage({
  id,
  listing,
}: ArtworkListingDetailPageProps) {
  // Shop vs portfolio controls back links and the listingType redirect checks below.
  const isShop = listing === 'shop'
  const backHref = isShop ? '/shop' : '/portfolio'
  const backLabel = isShop ? 'Back to Shop' : 'Back to Portfolio'

  let apiArtwork

  try {
    // Route id goes to getArtworkById in api.ts, then artwork-service via the gateway.
    // Soft fail shows retry copy instead of crashing the page.
    apiArtwork = await getArtworkById(id)
  } catch {
    // Network or server error. Show friendly not-found shell with back link.
    return (
      <ArtworkNotFound
        title="Could not load this piece"
        message="Try again in a moment or return to the collection."
        backHref={backHref}
        backLabel={backLabel}
      />
    )
  }

  if (!apiArtwork) {
    // Explicit 404 from getArtworkById. Triggers nested not-found.tsx for a real 404 status.
    notFound()
  }

  // API DTO becomes UiArtwork for gallery, price, and purchase UI.
  const artwork = mapArtworkToUi(apiArtwork)

  // Wrong listing type for this URL. Bounce to the matching shop or portfolio path.
  // Keeps /shop/[id] purchase UI off portfolio-only pieces and the reverse.
  if (isShop && artwork.listingType !== 'shop') {
    redirect(`/portfolio/${id}`)
  }

  if (!isShop && artwork.listingType === 'shop') {
    redirect(`/shop/${id}`)
  }

  // Related strip. Soft-loaded mapped UiArtwork[] for ArtworkStrip cards under the detail.
  const relatedArtworks = await getSimilarArtworks(artwork, 10)

  // BrowseDetailView branches shop purchase vs portfolio commission from listingType.
  return <BrowseDetailView artwork={artwork} relatedArtworks={relatedArtworks} />
}
