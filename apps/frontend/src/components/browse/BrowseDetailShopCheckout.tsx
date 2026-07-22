'use client'

import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import { Button } from '@/components/ui/Button'
import { useArtworkPurchase } from '@/lib/payments/useArtworkPurchase'
import type { Artwork } from '@/types/artwork'

type BrowseDetailShopCheckoutProps = {
  artwork: Artwork
}

export default function BrowseDetailShopCheckout({ artwork }: BrowseDetailShopCheckoutProps) {
  const { busy, error, notice, purchase } = useArtworkPurchase(artwork.id)

  return (
    <>
      <div className="browse-detail__checkout">
        <div id="browse-detail-cta" className="browse-detail__actions">
          <Button
            type="button"
            className="w-full"
            disabled={busy || artwork.price <= 0}
            aria-busy={busy}
            aria-disabled={busy || artwork.price <= 0}
            aria-label={
              artwork.price <= 0
                ? 'Purchase unavailable — price not set'
                : busy
                  ? 'Starting checkout'
                  : 'Purchase'
            }
            onClick={() => void purchase()}
          >
            {busy ? 'Starting checkout…' : 'Purchase'}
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
        {error ? (
          <p className="browse-detail__purchase-status browse-detail__purchase-status--error" role="alert">
            {error}
          </p>
        ) : null}
        {notice && !error ? (
          <p className="browse-detail__purchase-status browse-detail__purchase-status--ok" aria-live="polite">
            {notice}
          </p>
        ) : null}
      </div>

      <BrowseDetailStickyBar artwork={artwork} busy={busy} onPurchase={() => void purchase()} />
    </>
  )
}
