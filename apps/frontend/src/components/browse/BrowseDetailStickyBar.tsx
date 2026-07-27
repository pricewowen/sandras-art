'use client'

import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { UiArtwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

// Id of the in-page purchase CTA observed for sticky bar visibility.
const CTA_OBSERVE_ID = 'browse-detail-cta'

interface BrowseDetailStickyBarProps {
  artwork: UiArtwork
  onPurchase?: () => void
}

// Fixed bottom bar for shop detail after the main Purchase button scrolls away.
export default function BrowseDetailStickyBar({
  artwork,
  onPurchase,
}: BrowseDetailStickyBarProps) {
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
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
          <p className="browse-detail-sticky__title">{artwork.medium}</p>
          <p className="browse-detail-sticky__price font-display">{formatPrice(artwork.price)}</p>
        </div>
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
