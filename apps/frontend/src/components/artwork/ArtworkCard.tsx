// Catalog grid card for shop and portfolio browse pages.
import Link from 'next/link'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import { formatCreatedDate } from '@/lib/formatCreatedDate'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'

interface ArtworkCardProps {
  artwork: Artwork
  detailPath?: string
  /** Called just before navigation so catalog pages can restore scroll on Back. */
  onNavigate?: () => void
}

export default function ArtworkCard({ artwork, detailPath, onNavigate }: ArtworkCardProps) {
  // listingType picks shop vs portfolio href and which meta block (price vs date) renders.
  const isShopListing = artwork.listingType === 'shop'
  const resolvedDetailPath = detailPath ?? (isShopListing ? '/shop' : '/portfolio')
  const href = `${resolvedDetailPath}/${artwork.id}`
  const hoverLabel = isShopListing ? 'View Listing' : 'View Work'
  const imageSrc = artwork.image
  const isSold = isShopListing && artwork.status === 'Sold'

  return (
    <Link
      href={href}
      className={`grid-product block${isSold ? ' grid-product--sold' : ''}`}
      onClick={() => onNavigate?.()}
    >
      <div className="grid-product__content">
        <div className="grid-product__image-wrap media-hover">
          <div className="relative aspect-square">
            <ImageWithFallback
              src={imageSrc}
              alt={`${artwork.title}, ${artwork.medium}`}
              fill
              className="grid-product__image object-cover"
              sizes="(min-width: 1200px) 22vw, (min-width: 769px) 30vw, 46vw"
            />
          </div>
          {isSold ? (
            <span className="grid-product__tag grid-product__tag--sold-out">Sold out</span>
          ) : null}
          <MediaHoverExplore label={hoverLabel} />
        </div>
        {isShopListing ? (
          // Shop cards lead with price then title and category metadata.
          <div className="artwork-listing-meta artwork-listing-meta--shop grid-product__meta">
            <p className="artwork-listing-meta__price artwork-listing-meta__price--hero">
              {formatPrice(artwork.price)}
            </p>
            <h3 className="artwork-listing-meta__title font-display">{artwork.medium || artwork.title}</h3>
            <div className="artwork-listing-meta__summary">
              <span className="artwork-listing-meta__name font-display">{artwork.title}</span>
              {artwork.dimensions ? (
                <>
                  <span className="artwork-listing-meta__divider" aria-hidden="true" />
                  <span className="artwork-listing-meta__meta-item">{artwork.dimensions}</span>
                </>
              ) : null}
              {artwork.category ? (
                <>
                  <span className="artwork-listing-meta__divider" aria-hidden="true" />
                  <span className="artwork-listing-meta__meta-item">{artwork.category}</span>
                </>
              ) : null}
            </div>
          </div>
        ) : (
          // Portfolio cards lead with title and listed date instead of price.
          <div className="artwork-listing-meta artwork-listing-meta--portfolio grid-product__meta">
            <h3 className="artwork-listing-meta__title font-display">{artwork.title}</h3>
            <div className="artwork-listing-meta__specs">
              {artwork.medium ? (
                <span className="artwork-listing-meta__spec--truncate">
                  {artwork.medium}
                </span>
              ) : null}
              {artwork.medium && artwork.dimensions ? (
                <span className="artwork-listing-meta__divider" aria-hidden="true" />
              ) : null}
              {artwork.dimensions ? (
                <span className="artwork-listing-meta__spec--fixed">
                  {artwork.dimensions}
                </span>
              ) : null}
            </div>
            <div className="artwork-listing-meta__summary">
              {artwork.listedAt ? (
                <span className="artwork-listing-meta__meta-item">
                  {formatCreatedDate(artwork.listedAt)}
                </span>
              ) : null}
              {artwork.listedAt && artwork.category ? (
                <span className="artwork-listing-meta__divider" aria-hidden="true" />
              ) : null}
              {artwork.category ? (
                <span className="artwork-listing-meta__meta-item">{artwork.category}</span>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </Link>
  )
}
