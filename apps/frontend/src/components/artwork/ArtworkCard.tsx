// Catalog grid card for shop and portfolio browse pages.
// Receives one mapped UiArtwork from the current server page (mapArtworkToUi / mapArtworksToUi).
// listingType picks /shop vs /portfolio href and which meta block (price vs date) renders.
// Shop Available cards lead into detail, then the purchase checkout hop (form then Stripe) when price is set.
// Cards do not own catalog facets or soft URL replaceState. Those live in BrowseGallery.
import Link from 'next/link'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import { formatCreatedDate } from '@/lib/format'
import { formatPrice } from '@/lib/format'
import { joinTaxonomyLabels } from '@/lib/taxonomy'
import type { UiArtwork } from '@/types/artwork'

interface ArtworkCardProps {
  artwork: UiArtwork
  // Override when the card sits in a strip that always links to shop or portfolio.
  detailPath?: string
  /** Called just before navigation so catalog pages can restore scroll on Back. */
  onNavigate?: () => void
  /** Eager-load above-the-fold card images (first few tiles on a catalog page). */
  priority?: boolean
}

export default function ArtworkCard({
  artwork,
  detailPath,
  onNavigate,
  priority = false,
}: ArtworkCardProps) {
  // listingType picks shop vs portfolio href and which meta block (price vs date) renders.
  const isShopListing = artwork.listingType === 'shop'
  // Parent detailPath wins (home strip always /shop). Else follow mapped listingType.
  const resolvedDetailPath = detailPath ?? (isShopListing ? '/shop' : '/portfolio')
  // Detail page then loads getArtworkById for this id. Purchase lives one hop further on shop.
  const href = `${resolvedDetailPath}/${artwork.id}`
  const hoverLabel = isShopListing ? 'View Listing' : 'View Work'
  // Mapper sets image to the primary sorted image URL or a placeholder.
  const imageSrc = artwork.image
  // Sold overlay only for shop listings. Portfolio has no sold state in the card.
  const isSold = isShopListing && artwork.status === 'Sold'
  const materialsLabel = joinTaxonomyLabels(artwork.materials)

  return (
    <Link
      href={href}
      className={`grid-product block${isSold ? ' grid-product--sold' : ''}`}
      // Catalog pages stash scroll before the detail route mounts.
      onClick={() => onNavigate?.()}
    >
      <div className="grid-product__content">
        <div className="grid-product__image-wrap media-hover">
          <div className="relative aspect-square">
            <ImageWithFallback
              src={imageSrc}
              alt={`${artwork.title}, ${materialsLabel || artwork.category}`}
              fill
              className="grid-product__image object-cover"
              sizes="(min-width: 1200px) 22vw, (min-width: 769px) 30vw, 46vw"
              priority={priority}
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
            {/* Shop leads with materials as the display title, then the formal title below. */}
            <h3 className="artwork-listing-meta__title font-display">
              {materialsLabel || artwork.title}
            </h3>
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
              {materialsLabel ? (
                <span className="artwork-listing-meta__spec--truncate">
                  {materialsLabel}
                </span>
              ) : null}
              {materialsLabel && artwork.dimensions ? (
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
