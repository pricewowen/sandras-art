import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import BrowseDetailShopCheckout from '@/components/browse/BrowseDetailShopCheckout'
import ArtworkStrip from '@/components/home/ArtworkStrip'
import FeatureRow from '@/components/home/FeatureRow'
import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { formatCreatedDate } from '@/lib/formatCreatedDate'
import { formatPrice } from '@/lib/formatPrice'
import type { UiArtwork } from '@/types/artwork'

// Detail layout for one mapped UiArtwork from mapArtworkToUi.
// Parent page loads via getArtworkById through the gateway, then maps, then mounts this view.
// listingType drives shop purchase UI vs portfolio commission-only UI.
interface BrowseDetailViewProps {
  artwork: UiArtwork
  // Similar mapped pieces for the related strip below the fold.
  relatedArtworks?: UiArtwork[]
}

export default function BrowseDetailView({
  artwork,
  relatedArtworks = [],
}: BrowseDetailViewProps) {
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())
  // Shop listings show price and Purchase. Portfolio listings swap title and medium.
  const isShopListing = artwork.listingType === 'shop'
  // Sold shop pieces hide purchase and show commission CTA instead.
  const isSold = isShopListing && artwork.status === 'Sold'
  // UI artwork fields to display labels. Shop shows price and purchase. Portfolio swaps title and medium.
  const createdLabel = formatCreatedDate(artwork.listedAt) ?? null
  const dimensionsLabel = artwork.dimensions?.trim() || null
  const hasRelated = relatedArtworks.length > 0

  // Availability copy depends on listing type and mapped status.
  const availabilityValue = isSold
    ? 'Sold'
    : isShopListing
      ? 'Available'
      : 'Portfolio piece'

  // Related strip uses the dark band, so commission FeatureRow flips to light after it.
  const commissionBand = hasRelated ? 'light' : 'dark'

  return (
    <>
      <section className={`${homeSectionAttrs('light').className} browse-detail`}>
        <div className="container-page browse-detail__inner">
          <div className="browse-detail__main">
            <div
              className={`browse-detail__gallery${isSold ? ' browse-detail__gallery--sold' : ''}`}
            >
              {/* Mapped images array from artwork-service via mapArtworkToUi. */}
              <ArtworkImageGallery
                images={artwork.images}
                alt={imageAlt}
                previewTitle={artwork.title}
              />
            </div>

            <aside className="browse-detail__sidebar">
              <p className="subheading">{artwork.category}</p>
              {/* Shop cards lead with medium. Portfolio cards lead with title. */}
              <h1 className="browse-detail__title font-display">
                {isShopListing ? artwork.medium : artwork.title}
              </h1>

              {isShopListing && !isSold ? (
                // Mapped price from API. Purchase stays hidden for sold or portfolio.
                <div className="browse-detail__price-block">
                  <p className="browse-detail__price font-display">{formatPrice(artwork.price)}</p>
                </div>
              ) : null}

              <div className="browse-detail__meta">
                <p className="browse-detail__meta-row">
                  <span className="browse-detail__meta-label">Availability</span>
                  <span>{availabilityValue}</span>
                </p>
                {isShopListing ? (
                  // Shop shows formal title under medium. Portfolio shows medium under title.
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Title</span>
                    <span>{artwork.title}</span>
                  </p>
                ) : (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Medium</span>
                    <span>{artwork.medium}</span>
                  </p>
                )}
                {dimensionsLabel ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Dimensions</span>
                    <span>{dimensionsLabel}</span>
                  </p>
                ) : null}
                {createdLabel ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">
                      {isShopListing ? 'Listed' : 'Date made'}
                    </span>
                    <span>{createdLabel}</span>
                  </p>
                ) : null}
              </div>

              {hasDescription ? (
                <p className="browse-detail__description">{artwork.description}</p>
              ) : null}

              {isShopListing && !isSold ? (
                // Purchase CTA then /shop/[id]/purchase then checkoutArtwork (order-service).
                <BrowseDetailShopCheckout artwork={artwork} />
              ) : (
                <div className="browse-detail__checkout">
                  {/* Portfolio and sold shop pieces share the commission CTA anchor id. */}
                  <div id="browse-detail-cta" className="browse-detail__actions">
                    <Button href="/commission" variant="primary" className="w-full">
                      Request a similar piece
                    </Button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {hasRelated ? (
        // Related strip uses the same mapped UiArtwork shape as the gallery cards.
        // detailPath="/shop" so related cards always open shop detail routes.
        <section className={`${homeSectionAttrs('dark').className} browse-detail-related`}>
          <div className="container-page">
            <ArtworkStrip
              artworks={relatedArtworks}
              title="Similar pieces"
              detailPath="/shop"
            />
          </div>
        </section>
      ) : null}

      {/* Commission promo closes the detail page under related or the main band. */}
      <FeatureRow
        subheading="Commissions"
        title="Request a similar piece"
        image="/images/explore/explore-commissions.png"
        imageAlt="Empty custom backing board on an easel ready for a commission"
        href="/commission"
        ctaLabel="Start a commission"
        imagePosition="right"
        band={commissionBand}
      >
        <p>
          Share the size, wood preferences, and style you want. I will create a
          piece inspired by this work.
        </p>
      </FeatureRow>
    </>
  )
}
