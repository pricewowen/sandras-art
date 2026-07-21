'use client'

import { Button } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

const CTA_OBSERVE_ID = 'browse-detail-cta'

interface BrowseDetailStickyBarProps {
  artwork: Artwork
}

export default function BrowseDetailStickyBar({ artwork }: BrowseDetailStickyBarProps) {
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
          <p className="browse-detail-sticky__title">{artwork.medium}</p>
          <p className="browse-detail-sticky__price font-display">{formatPrice(artwork.price)}</p>
        </div>
        <Button
          type="button"
          className="browse-detail-sticky__cta"
          disabled
          title="Coming soon"
          aria-label="Purchase (coming soon)"
        >
          Purchase
        </Button>
      </div>
    </div>
  )
}
