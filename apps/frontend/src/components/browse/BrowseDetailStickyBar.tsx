'use client'

import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { UiArtwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

// Id of the in-page purchase CTA observed for sticky bar visibility.
// Must match the id on BrowseDetailShopCheckout and portfolio commission CTAs.
const CTA_OBSERVE_ID = 'browse-detail-cta'

interface BrowseDetailStickyBarProps {
  // Mapped artwork from mapArtworkToUi. Shop listings show price here.
  artwork: UiArtwork
  // Parent can pass true while starting checkout. Currently unused on detail.
  busy?: boolean
  // Parent wires this to router.push for /shop/[id]/purchase.
  // Undefined when price is unset so the sticky CTA stays disabled.
  onPurchase?: () => void
}

// Fixed bottom bar for shop detail after the main Purchase button scrolls away.
export default function BrowseDetailStickyBar({
  artwork,
  busy = false,
  onPurchase,
}: BrowseDetailStickyBarProps) {
  // Hidden until the in-page CTA scrolls out of view.
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
    // Sticky purchase bar appears only after the in-page CTA scrolls out of view.
    const target = document.getElementById(CTA_OBSERVE_ID)
    if (!target) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        // When the main CTA is off-screen, show this duplicate purchase control.
        setShowBar(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  // Stay unmounted until the observer says the primary CTA is gone.
  if (!showBar) return null

  return (
    <div className="browse-detail-sticky" role="region" aria-label="Quick purchase">
      <div className="browse-detail-sticky__inner">
        <div className="browse-detail-sticky__summary">
          {/* Shop sticky bar mirrors the medium-first title pattern. */}
          <p className="browse-detail-sticky__title">{artwork.medium}</p>
          {/* Mapped price from UiArtwork. Same formatPrice helper as the sidebar. */}
          <p className="browse-detail-sticky__price font-display">{formatPrice(artwork.price)}</p>
        </div>
        <Button
          type="button"
          className="browse-detail-sticky__cta"
          // Disabled when busy, price unset, or parent omitted onPurchase.
          disabled={busy || artwork.price <= 0 || !onPurchase}
          aria-busy={busy}
          aria-disabled={busy || artwork.price <= 0 || !onPurchase}
          aria-label={
            artwork.price <= 0
              ? 'Purchase unavailable. Price not set'
              : busy
                ? 'Starting checkout'
                : 'Purchase'
          }
          // Goes to /shop/[id]/purchase via the parent goToPurchase handler.
          onClick={() => onPurchase?.()}
        >
          {busy ? 'Starting…' : 'Purchase'}
        </Button>
      </div>
    </div>
  )
}
