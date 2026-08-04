'use client'

// Mobile shop detail sticky purchase bar. Parent BrowseDetailShopCheckout sets the CTA id and onPurchase.
// When the in-page CTA scrolls away, IntersectionObserver sets showBar.
// The same onPurchase then goes to /shop/[id]/purchase (purchase checkout hop), not Stripe directly.
import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/format'
import { joinTaxonomyLabels } from '@/lib/taxonomy'
import type { UiArtwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

// Must match the id on BrowseDetailShopCheckout purchase button wrapper.
const CTA_OBSERVE_ID = 'browse-detail-cta'

interface BrowseDetailStickyBarProps {
  // Mapped shop listing for medium label and formatted price in the bar summary.
  artwork: UiArtwork
  // Same handler as the main Purchase button. Undefined when price is unset or purchase is disabled.
  onPurchase?: () => void
}

// Fixed bottom bar for shop detail after the main Purchase button scrolls away.
export default function BrowseDetailStickyBar({
  artwork,
  onPurchase,
}: BrowseDetailStickyBarProps) {
  // True when the main CTA is off screen so the fixed bar replaces it on mobile.
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
    const target = document.getElementById(CTA_OBSERVE_ID)
    if (!target) return

    // Show the bar when the in-page Purchase button leaves the viewport.
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBar(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  // Bar stays unmounted while the main CTA is still visible.
  if (!showBar) return null

  return (
    <div className="browse-detail-sticky" role="region" aria-label="Quick purchase">
      <div className="browse-detail-sticky__inner">
        <div className="browse-detail-sticky__summary">
          <p className="browse-detail-sticky__title">
            {joinTaxonomyLabels(artwork.materials) || artwork.title}
          </p>
          <p className="browse-detail-sticky__price font-display">{formatPrice(artwork.price)}</p>
        </div>
        {/* Same purchase hop as the main CTA. Parent may omit onPurchase when price is unset. */}
        <Button
          type="button"
          className="browse-detail-sticky__cta"
          disabled={artwork.price <= 0 || !onPurchase}
          aria-disabled={artwork.price <= 0 || !onPurchase}
          aria-label={
            artwork.price <= 0
              ? 'Purchase unavailable. Price not set'
              : 'Purchase'
          }
          onClick={() => onPurchase?.()}
        >
          Purchase
        </Button>
      </div>
    </div>
  )
}
