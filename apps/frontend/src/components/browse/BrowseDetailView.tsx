import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import ArtworkStrip from '@/components/home/ArtworkStrip'
import FeatureRow from '@/components/home/FeatureRow'
import { Button, ButtonLink } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatArtworkTitle } from '@/lib/formatArtworkTitle'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'

interface BrowseDetailViewProps {
  artwork: Artwork
  relatedArtworks?: Artwork[]
}

export default function BrowseDetailView({
  artwork,
  relatedArtworks = [],
}: BrowseDetailViewProps) {
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())
  const isShopListing = artwork.listingType === 'shop'
  const isSold = isShopListing && artwork.status === 'Sold'
  const createdLabel = formatCreatedDate(artwork.listedAt) ?? null
  const dimensionsLabel = artwork.dimensions?.trim() || null

  const descriptionCopy = hasDescription
    ? artwork.description
    : isShopListing
      ? 'A one-of-a-kind wood mosaic from the studio. Reach out for more photos, details, or to reserve this piece.'
      : 'Archived studio work. If this piece speaks to you, request a similar commission and we can talk through size, wood, and finish.'

  const availabilityValue = isSold
    ? 'Sold'
    : isShopListing
      ? 'Available'
      : 'Portfolio piece'

  // Alternating bands: light → dark → light → dark
  let bandIndex = 0
  const nextBand = (): 'light' | 'dark' => {
    const band = bandIndex % 2 === 0 ? 'light' : 'dark'
    bandIndex += 1
    return band
  }

  const heroBand = nextBand()
  const relatedBand = relatedArtworks.length > 0 ? nextBand() : null
  const commissionBand = nextBand()

  return (
    <>
      <section className={`${homeSectionAttrs(heroBand).className} browse-detail`}>
        <div className="container-page browse-detail__inner">
          <div className="browse-detail__main">
            <div className="browse-detail__gallery">
              <ArtworkImageGallery images={artwork.images} alt={imageAlt} />
            </div>

            <aside className="browse-detail__sidebar">
              <p className="subheading">{artwork.category}</p>
              <h1 className="browse-detail__title font-display">
                {isShopListing ? artwork.medium : formatArtworkTitle(artwork.title)}
              </h1>

              <div className="browse-detail__price-block">
                {isShopListing ? (
                  <p className="browse-detail__price font-display">
                    {isSold ? 'Sold out' : formatPrice(artwork.price)}
                  </p>
                ) : (
                  <p className="browse-detail__price font-display">Studio archive</p>
                )}
                {isSold ? <p className="browse-detail__price-meta">This piece has sold</p> : null}
              </div>

              <div className="browse-detail__meta">
                <p className="browse-detail__meta-row">
                  <span className="browse-detail__meta-label">Availability</span>
                  <span>{availabilityValue}</span>
                </p>
                {isShopListing ? (
                  <p className="browse-detail__meta-row">
                    <span className="browse-detail__meta-label">Title</span>
                    <span>{formatArtworkTitle(artwork.title)}</span>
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

              <p className="browse-detail__description">{descriptionCopy}</p>

              <div className="browse-detail__checkout">
                <div id="browse-detail-cta" className="browse-detail__actions">
                  {isShopListing && !isSold ? (
                    <Button type="button" className="w-full">
                      Purchase
                    </Button>
                  ) : null}
                  <ButtonLink
                    href="/commission"
                    variant={isShopListing && !isSold ? 'secondary' : 'primary'}
                    className="w-full"
                  >
                    Request a similar piece
                  </ButtonLink>
                </div>

                {isShopListing && !isSold ? (
                  <p className="browse-detail__shipping-note">
                    Calgary studio pickup available. Delivery or shipping arranged after purchase.
                  </p>
                ) : null}
              </div>
            </aside>
          </div>
        </div>

        {isShopListing && !isSold ? (
          <BrowseDetailStickyBar artwork={artwork} observeId="browse-detail-cta" />
        ) : null}
      </section>

      {relatedArtworks.length > 0 && relatedBand ? (
        <section className={`${homeSectionAttrs(relatedBand).className} browse-detail-related`}>
          <div className="container-page">
            <ArtworkStrip
              artworks={relatedArtworks}
              title="Similar pieces available"
              detailPath="/shop"
            />
          </div>
        </section>
      ) : null}

      <FeatureRow
        subheading="Commissions"
        title="Request a similar piece"
        image="/images/process/mosaic-assembly.png"
        imageAlt="Hands placing wood slices into a mosaic panel"
        href="/commission"
        ctaLabel="Start a commission"
        imagePosition="right"
        band={commissionBand}
      >
        <p>
          Share a size, wood preference, and the feeling you want on the wall. We will shape a
          one-of-a-kind mosaic inspired by this piece.
        </p>
      </FeatureRow>
    </>
  )
}
