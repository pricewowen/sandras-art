import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'

interface BrowseDetailViewProps {
  artwork: Artwork
}

export default function BrowseDetailView({ artwork }: BrowseDetailViewProps) {
  const { className: bandClass } = homeSectionAttrs('light')
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())
  const isShopListing = artwork.listingType === 'shop'
  const isSold = isShopListing && artwork.status === 'Sold'
  const createdLabel = formatCreatedDate(artwork.listedAt) ?? null

  const specifics = [
    { label: 'Category', value: artwork.category },
    { label: 'Medium', value: artwork.medium },
    { label: 'Dimensions', value: artwork.dimensions || 'Not listed' },
    { label: 'Listing', value: isShopListing ? (isSold ? 'Sold' : 'Available') : 'Portfolio' },
    ...(createdLabel
      ? [{ label: isShopListing ? 'Listed' : 'Date made', value: createdLabel }]
      : []),
    { label: 'Type', value: 'Original wood mosaic' },
  ]

  const descriptionCopy = hasDescription
    ? artwork.description
    : isShopListing
      ? 'A one-of-a-kind wood mosaic from the studio. Reach out for more photos, details, or to reserve this piece.'
      : 'Archived studio work. If this piece speaks to you, request a similar commission and we can talk through size, wood, and finish.'

  return (
    <section className={`${bandClass} browse-detail`}>
      <div className="container-page browse-detail__inner">
        <div className="browse-detail__main">
          <div className="browse-detail__gallery">
            <ArtworkImageGallery images={artwork.images} alt={imageAlt} />
          </div>

          <aside className="browse-detail__sidebar">
            <p className="subheading">{artwork.category}</p>
            <h1 className="browse-detail__title font-display">{artwork.title}</h1>

            <div className="browse-detail__price-block">
              {isShopListing ? (
                <p className="browse-detail__price font-display">
                  {isSold ? 'Sold out' : formatPrice(artwork.price)}
                </p>
              ) : (
                <p className="browse-detail__price font-display">Studio archive</p>
              )}
              {isShopListing && !isSold ? (
                <p className="browse-detail__price-meta">One of a kind</p>
              ) : null}
              {!isShopListing ? (
                <p className="browse-detail__price-meta">Past work · Similar commissions available</p>
              ) : null}
              {isSold ? <p className="browse-detail__price-meta">This piece has sold</p> : null}
            </div>

            <div className="browse-detail__availability">
              <span className="browse-detail__availability-label">Availability</span>
              <span className="browse-detail__availability-value">
                {isSold ? 'Sold' : isShopListing ? '1 available' : 'Portfolio piece'}
              </span>
            </div>

            <div id="browse-detail-cta" className="browse-detail__actions">
              {isShopListing && !isSold ? (
                <Button type="button" className="w-full">
                  Buy it now
                </Button>
              ) : null}
              <ButtonLink
                href="/commission"
                variant={isShopListing && !isSold ? 'secondary' : 'primary'}
                className="w-full"
              >
                {isShopListing ? 'Request a custom piece' : 'Request something similar'}
              </ButtonLink>
            </div>

            {isShopListing && !isSold ? (
              <div className="browse-detail__shipping">
                <h2 className="browse-detail__shipping-title">Shipping</h2>
                <p className="browse-detail__shipping-copy">
                  Calgary studio pickup available. Delivery or shipping arranged after purchase.
                </p>
              </div>
            ) : null}
          </aside>
        </div>

        <div className="browse-detail__about">
          <div className="browse-detail__tabs" role="tablist" aria-label="About this item">
            <button
              type="button"
              className="browse-detail__tab browse-detail__tab--active"
              role="tab"
              aria-selected="true"
            >
              About this item
            </button>
          </div>

          <section className="browse-detail__section" aria-labelledby="item-specifics-title">
            <h2 id="item-specifics-title" className="browse-detail__section-title font-display">
              Item specifics
            </h2>
            <dl className="browse-detail__specifics">
              {specifics.map((row) => (
                <div key={row.label} className="browse-detail__specifics-row">
                  <dt>{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="browse-detail__section" aria-labelledby="item-description-title">
            <h2 id="item-description-title" className="browse-detail__section-title font-display">
              Item description
            </h2>
            <h3 className="browse-detail__section-subtitle">{artwork.title}</h3>
            <p className="browse-detail__section-copy">{descriptionCopy}</p>
            <p className="browse-detail__section-included">Included</p>
            <ul className="browse-detail__section-list">
              <li>Original handcrafted wood mosaic</li>
              <li>{artwork.medium}</li>
              <li>
                {isShopListing
                  ? 'Studio pickup or shipping arranged after purchase'
                  : 'Option to request a similar commissioned piece'}
              </li>
            </ul>
          </section>

          <section className="browse-detail__section" aria-labelledby="care-title">
            <h2 id="care-title" className="browse-detail__section-title font-display">
              Care &amp; materials
            </h2>
            <p className="browse-detail__section-copy">
              Finished with a durable seal suited to indoor display. Avoid prolonged direct
              sunlight and excessive moisture. Each slice is natural wood, so grain and tone vary
              slightly from the photos.
            </p>
          </section>
        </div>
      </div>

      {isShopListing && !isSold ? (
        <BrowseDetailStickyBar artwork={artwork} observeId="browse-detail-cta" />
      ) : null}
    </section>
  )
}
