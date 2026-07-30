'use client'

// Shop detail purchase CTA and sticky bar for a mapped UiArtwork.
// Purchase checkout hop: this CTA then /shop/[id]/purchase then ShopPurchaseForm then checkoutArtwork.
// checkoutArtwork POSTs through the gateway to artwork-service, which starts Stripe Checkout.
// Portfolio detail never mounts this component. BrowseDetailView gates on listingType === 'shop'.
import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import { Button } from '@/components/ui/Button'
import type { UiArtwork } from '@/types/artwork'
import { useRouter } from 'next/navigation'

type BrowseDetailShopCheckoutProps = {
  // Mapped shop listing. price and id drive the purchase route and disabled state.
  artwork: UiArtwork
}

export default function BrowseDetailShopCheckout({ artwork }: BrowseDetailShopCheckoutProps) {
  const router = useRouter()
  // Purchase page path. Form validation and Stripe checkout live on that route, not here.
  const purchaseHref = `/shop/${artwork.id}/purchase`
  // Mapper sets price to 0 when admin has not listed a dollar amount.
  // Gate purchase so checkoutArtwork is never started without a real price.
  const canPurchase = artwork.price > 0

  // Client navigate to the purchase hop only when the mapped price is valid.
  // StaffCommerceGate on the purchase page still blocks ADMIN roles afterward.
  function goToPurchase() {
    if (!canPurchase) return
    router.push(purchaseHref)
  }

  return (
    <>
      <div className="browse-detail__checkout">
        {/* CTA id is observed by BrowseDetailStickyBar for show and hide. */}
        <div id="browse-detail-cta" className="browse-detail__actions">
          <Button
            type="button"
            className="w-full"
            disabled={!canPurchase}
            aria-disabled={!canPurchase}
            aria-label={
              canPurchase ? 'Purchase' : 'Purchase unavailable. Price not set'
            }
            onClick={goToPurchase}
          >
            Purchase
          </Button>
          {/* Commission path for buyers who want a similar custom piece instead. */}
          <Button href="/commission" variant="secondary" className="w-full">
            Request a similar piece
          </Button>
        </div>
        {artwork.price <= 0 ? (
          // Explains the disabled Purchase button when mapped price is unset.
          <p className="browse-detail__purchase-status" aria-live="polite">
            Purchase is unavailable until a price is set.
          </p>
        ) : null}
      </div>

      {/* Sticky bar reuses goToPurchase so mobile users keep a purchase CTA while scrolling. */}
      <BrowseDetailStickyBar
        artwork={artwork}
        onPurchase={canPurchase ? goToPurchase : undefined}
      />
    </>
  )
}
