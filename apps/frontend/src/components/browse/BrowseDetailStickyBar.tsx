'use client'

import { ButtonLink } from '@/components/ui/Button'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'
import { useEffect, useState } from 'react'

interface BrowseDetailStickyBarProps {
  artwork: Artwork
  observeId: string
}

export default function BrowseDetailStickyBar({ artwork, observeId }: BrowseDetailStickyBarProps) {
  const [showBar, setShowBar] = useState(false)

  useEffect(() => {
    const target = document.getElementById(observeId)
    if (!target) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBar(!entry.isIntersecting)
      },
      { threshold: 0, rootMargin: '0px' },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [observeId])

  if (!showBar) return null

  return (
    <div className="shop-detail-sticky" role="region" aria-label="Quick purchase">
      <div className="shop-detail-sticky__inner">
        <div className="shop-detail-sticky__summary">
          <p className="shop-detail-sticky__title">{artwork.title}</p>
          <p className="shop-detail-sticky__price">{formatPrice(artwork.price)}</p>
        </div>
        <ButtonLink href="/contact" className="shop-detail-sticky__cta">
          Contact to purchase
        </ButtonLink>
      </div>
    </div>
  )
}
