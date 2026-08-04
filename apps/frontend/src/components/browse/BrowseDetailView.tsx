// Detail layout for one mapped UiArtwork from mapArtworkToUi.
// Parent page loads via getArtworkById through the gateway, then maps, then mounts this view.
// listingType drives shop purchase UI vs portfolio commission-only UI.
// Shop purchase checkout hop: BrowseDetailShopCheckout, then /shop/[id]/purchase, then Stripe.
import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import BrowseDetailShopCheckout from '@/components/browse/BrowseDetailShopCheckout'
import ArtworkStrip from '@/components/home/ArtworkStrip'
import FeatureRow from '@/components/home/FeatureRow'
import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { formatCreatedDate } from '@/lib/format'
import { formatPrice } from '@/lib/format'
import { joinTaxonomyLabels } from '@/lib/taxonomy'
import type { UiArtwork } from '@/types/artwork'

interface BrowseDetailViewProps {
  artwork: UiArtwork
  // Similar mapped pieces for the related strip below the fold.
  relatedArtworks?: UiArtwork[]
}

export default function BrowseDetailView({
  artwork,
  relatedArtworks = [],
}: BrowseDetailViewProps) {
  const materialsLabel = joinTaxonomyLabels(artwork.materials)
  const stylesLabel = joinTaxonomyLabels(artwork.styles)
  const imageAlt = `${artwork.title}, ${materialsLabel || artwork.category}`
  const hasDescription = Boolean(artwork.description?.trim())
  const hasStyle = Boolean(stylesLabel)
  // Shop listings show price and Purchase. Portfolio is commission-oriented.
  const isShopListing = artwork.listingType === 'shop'
  // Sold shop pieces hide purchase and show commission CTA instead.
  const isSold = isShopListing && artwork.status === 'Sold'
  // Meta rows follow admin form order: dims, availability, listed/date, materials, style.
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
              <h1 className="browse-detail__title font-display">{artwork.title}</h1>

              {isShopListing && !isSold ? (
                // Mapped price from API. Purchase stays hidden for sold or portfolio.
                <div className="browse-detail__price-block">
                  <p className="browse-detail__price font-display">{formatPrice(artwork.price)}</p>
                </div>
              ) : null}

              {/* Meta order matches admin ArtworkForm: dims -> status/date -> materials -> style. */}
              <div className="browse-detail__meta">
                {dimensionsLabel ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Dimensions</span>
                    <span>{dimensionsLabel}</span>
                  </p>
                ) : null}
                <p className="browse-detail__meta-row">
                  <span className="browse-detail__meta-label">Availability</span>
                  <span>{availabilityValue}</span>
                </p>
                {createdLabel ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">
                      {isShopListing ? 'Listed' : 'Date made'}
                    </span>
                    <span>{createdLabel}</span>
                  </p>
                ) : null}
                {materialsLabel ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Materials</span>
                    <span>{materialsLabel}</span>
                  </p>
                ) : null}
                {hasStyle ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Style</span>
                    <span>{stylesLabel}</span>
                  </p>
                ) : null}
              </div>

              {hasDescription ? (
                <p className="browse-detail__description">{artwork.description}</p>
              ) : null}

              {isShopListing && !isSold ? (
                // Purchase checkout hop: CTA, then /shop/[id]/purchase, then ShopPurchaseForm, then Stripe.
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
