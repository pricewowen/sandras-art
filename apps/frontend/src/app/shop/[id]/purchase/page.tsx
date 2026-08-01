import ArtworkNotFound from '@/components/artwork/ArtworkNotFound'
import StaffCommerceGate from '@/components/auth/StaffCommerceGate'
import ShopPurchaseForm from '@/components/shop/ShopPurchaseForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { getArtworkById } from '@/lib/api'
import { mapArtworkToUi } from '@/lib/mappers/artwork'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'
import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

// Props for the shop checkout route under /shop/[id]/purchase.
interface ShopPurchasePageProps {
  params: Promise<{ id: string }>
}

// Document title for the checkout step. Soft fails when artwork is unavailable.
export async function generateMetadata({
  params,
}: ShopPurchasePageProps): Promise<Metadata> {
  const { id } = await params
  // Metadata soft fails when getArtworkById throws.
  const artwork = await getArtworkById(id).catch(() => null)
  const title = artwork?.title?.trim() || 'Shop piece'
  return publicPageMetadata({
    title: `Purchase · ${title}`,
    description: `Complete your purchase of ${title} with Calgary pickup or drop-off.`,
    path: `/shop/${id}/purchase`,
    noIndex: true,
  })
}

/**
 * Shop purchase page (purchase checkout hop).
 * Reached from BrowseDetailShopCheckout after the detail Purchase CTA.
 * Data hop: getArtworkById then mapArtworkToUi then gates or ShopPurchaseForm.
 * Form confirm then checkoutArtwork (gateway :8082, artwork-service) then Stripe Checkout URL.
 * Browser assigns window.location to that URL. Payment is hosted by Stripe, not this app.
 * Success lands on /checkout/success. Cancel lands on /checkout/cancel.
 * Paid status and sold mark happen later in the artwork-service webhook, not in this RSC.
 */
export default async function ShopPurchasePage({ params }: ShopPurchasePageProps) {
  const { id } = await params
  const { className: bandClass } = homeSectionAttrs('light')

  let apiArtwork
  try {
    // Load raw API artwork before mapping for checkout validation.
    apiArtwork = await getArtworkById(id)
  } catch {
    // Soft fail with retry copy instead of an error boundary.
    return (
      <ArtworkNotFound
        title="Could not load this piece"
        message="Try again in a moment or return to the shop."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  if (!apiArtwork) {
    // Missing body after a successful HTTP response.
    return (
      <ArtworkNotFound
        title="Piece not found"
        message="This piece may be sold, archived, or unavailable. Return to the shop to browse other work."
        backHref="/shop"
        backLabel="Back to Shop"
      />
    )
  }

  // Map API DTO to UiArtwork for price and status checks before mounting the form.
  const artwork = mapArtworkToUi(apiArtwork)

  if (artwork.listingType !== 'shop') {
    // Portfolio piece linked from shop. Send to portfolio detail (no purchase hop).
    redirect(`/portfolio/${id}`)
  }

  if (artwork.status !== 'Available' || artwork.price <= 0) {
    // Sold or unpriced pieces cannot enter checkout. Bounce back to shop detail.
    redirect(`/shop/${id}`)
  }

  // Checkout form with Stripe and Calgary fulfillment options.
  // StaffCommerceGate swaps the form for an unavailable shell when an admin JWT is present.
  return (
    <StaffCommerceGate
      title="Staff accounts cannot place orders"
      secondaryHref="/shop"
      secondaryLabel="View shop"
    >
      <section className={bandClass}>
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="page-intro">
              <p className="subheading">Shop</p>
              <h1 className="page-intro__title font-display">Complete your purchase</h1>
              <p className="page-intro__lede">
                Review your details, then pay securely with Stripe.
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={80}>
            {/* ShopPurchaseForm owns validation, review step, checkoutArtwork POST, and Stripe redirect. */}
            <ShopPurchaseForm
              artworkId={artwork.id}
              artworkTitle={artwork.title}
              artworkPrice={artwork.price}
              artworkCategory={artwork.category}
              artworkDimensions={artwork.dimensions}
              artworkMedium={artwork.medium}
            />
          </ScrollReveal>
        </div>
      </section>
    </StaffCommerceGate>
  )
}
