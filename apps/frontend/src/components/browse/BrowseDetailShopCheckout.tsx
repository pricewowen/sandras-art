'use client'

import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import { Button } from '@/components/ui/Button'
import type { Artwork } from '@/types/artwork'
import { useRouter } from 'next/navigation'

type BrowseDetailShopCheckoutProps = {
  artwork: Artwork
}

export default function BrowseDetailShopCheckout({ artwork }: BrowseDetailShopCheckoutProps) {
  const router = useRouter()
  const purchaseHref = `/shop/${artwork.id}/purchase`
  const canPurchase = artwork.price > 0

  function goToPurchase() {
    if (!canPurchase) return
    router.push(purchaseHref)
  }

  return (
    <>
      <div className="browse-detail__checkout">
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
          <Button href="/commission" variant="secondary" className="w-full">
            Request a similar piece
          </Button>
        </div>
        {artwork.price <= 0 ? (
          <p className="browse-detail__purchase-status" aria-live="polite">
            Purchase is unavailable until a price is set.
          </p>
        ) : null}
      </div>

      <BrowseDetailStickyBar
        artwork={artwork}
        busy={false}
        onPurchase={canPurchase ? goToPurchase : undefined}
      />
    </>
  )
}
