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
 * Shop purchase page.
 * Data hop: getArtworkById then mapArtworkToUi then redirects or ShopPurchaseForm.
 * Form submit goes to create order then Stripe. Success lands on /checkout/success.
 * Cancel lands on /checkout/cancel. Webhook marks the order paid on the server.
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

  // Map API DTO to UiArtwork for price and status checks.
  const artwork = mapArtworkToUi(apiArtwork)

  if (artwork.listingType !== 'shop') {
    // Portfolio piece linked from shop. Send to portfolio detail.
    redirect(`/portfolio/${id}`)
  }

  if (artwork.status !== 'Available' || artwork.price <= 0) {
    // Sold or unpriced pieces cannot enter checkout.
    redirect(`/shop/${id}`)
  }

  // Checkout form with Stripe and Calgary fulfillment options.
  // StaffCommerceGate swaps the form for an unavailable shell when an admin JWT is present.
  // After Stripe pays, artwork-service webhook marks sold and creates the shop order.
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
                Confirm pickup or drop-off in Calgary, then pay securely with Stripe.
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={80}>
            {/* ShopPurchaseForm owns validation, order create, and Stripe redirect. */}
            <ShopPurchaseForm
              artworkId={artwork.id}
              artworkTitle={artwork.title}
              artworkPrice={artwork.price}
            />
          </ScrollReveal>
        </div>
      </section>
    </StaffCommerceGate>
  )
}
