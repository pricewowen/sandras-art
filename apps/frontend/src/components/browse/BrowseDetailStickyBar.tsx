'use client'

import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

// Id of the in-page purchase CTA observed for sticky bar visibility.
const CTA_OBSERVE_ID = 'browse-detail-cta'

interface BrowseDetailStickyBarProps {
  // Mapped artwork from mapArtworkToUi.
  artwork: Artwork
  busy?: boolean
  // Parent wires this to router.push for /shop/[id]/purchase.
  onPurchase?: () => void
}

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
        setShowBar(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  if (!showBar) return null

  return (
    <div className="browse-detail-sticky" role="region" aria-label="Quick purchase">
      <div className="browse-detail-sticky__inner">
        <div className="browse-detail-sticky__summary">
          {/* Shop sticky bar mirrors the medium-first title pattern. */}
          <p className="browse-detail-sticky__title">{artwork.medium}</p>
          <p className="browse-detail-sticky__price font-display">{formatPrice(artwork.price)}</p>
        </div>
        <Button
          type="button"
          className="browse-detail-sticky__cta"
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
          onClick={() => onPurchase?.()}
        >
          {busy ? 'Starting…' : 'Purchase'}
        </Button>
      </div>
    </div>
  )
}
