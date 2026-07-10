import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import BrowseDetailStickyBar from '@/components/browse/BrowseDetailStickyBar'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { ButtonLink } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { catalogHref, formatCreatedDate } from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'
import Link from 'next/link'

interface BrowseDetailViewProps {
  artwork: Artwork
}

const shopTrustPoints = [
  'Handcrafted in Calgary',
  'One-of-a-kind original',
  'Studio pickup or shipping arranged',
]

const portfolioTrustPoints = [
  'Handcrafted in Calgary',
  'One-of-a-kind original',
  'Similar commissions available',
]

export default function BrowseDetailView({ artwork }: BrowseDetailViewProps) {
  const { className: bandClass } = homeSectionAttrs('light')
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())
  const isShopListing = artwork.listingType === 'shop'
  const isSold = isShopListing && artwork.status === 'Sold'
  const createdLabel = formatCreatedDate(artwork.listedAt) ?? null
  const trustPoints = isShopListing ? shopTrustPoints : portfolioTrustPoints
  const catalogLabel = isShopListing ? 'Shop' : 'Portfolio'
  const backHref = catalogHref(isShopListing ? 'shop' : 'portfolio')

  return (
    <section className={`${bandClass} shop-detail-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <nav className="shop-detail-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="shop-detail-breadcrumb__sep" aria-hidden>
              /
            </span>
            <Link href={backHref}>{catalogLabel}</Link>
            <span className="shop-detail-breadcrumb__sep" aria-hidden>
              /
            </span>
            <span className="shop-detail-breadcrumb__current" aria-current="page">
              {artwork.title}
            </span>
          </nav>
        </ScrollReveal>

        <div className="shop-detail-grid">
          <ScrollReveal variant="fade-up" className="shop-detail-gallery">
            <ArtworkImageGallery images={artwork.images} alt={imageAlt} />
          </ScrollReveal>

          <div className="shop-detail-panel">
            <ScrollReveal variant="fade-up" delay={80}>
              <p className="subheading">
                {isShopListing ? artwork.category : `Portfolio · ${artwork.category}`}
              </p>
              <h1 className="shop-detail-title font-display">{artwork.title}</h1>

              <div className="shop-detail-price-block">
                {isShopListing ? (
                  <>
                    <p className="shop-detail-price">
                      {isSold ? 'Sold out' : formatPrice(artwork.price)}
                    </p>
                    {!isSold ? (
                      <p className="shop-detail-price-note">CAD. Includes studio consultation.</p>
                    ) : (
                      <p className="shop-detail-price-note">
                        This piece has sold. Browse other work or request a similar commission.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="shop-detail-price">{formatPrice(artwork.price)}</p>
                    <p className="shop-detail-price-note">
                      Past work from the studio. Request a similar commission if you love this
                      piece.
                    </p>
                  </>
                )}
              </div>

              {!isSold ? (
                <ul className="shop-detail-trust" aria-label="Piece details">
                  {trustPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              ) : null}

              <div id="browse-detail-cta" className="shop-detail-actions">
                {isShopListing && !isSold ? (
                  <ButtonLink href="/contact" className="w-full">
                    Contact to purchase
                  </ButtonLink>
                ) : null}
                <ButtonLink
                  href="/commission"
                  variant={isShopListing && !isSold ? 'secondary' : 'primary'}
                  className="w-full"
                >
                  {isShopListing ? 'Request something custom' : 'Request something similar'}
                </ButtonLink>
                <ButtonLink href={backHref} variant="secondary" className="w-full">
                  {isShopListing ? 'Back to Shop' : 'Back to Portfolio'}
                </ButtonLink>
              </div>

              <dl className="shop-detail-specs">
                <div className="shop-detail-spec">
                  <dt>Dimensions</dt>
                  <dd>{artwork.dimensions || 'Not listed'}</dd>
                </div>
                <div className="shop-detail-spec">
                  <dt>Medium</dt>
                  <dd>{artwork.medium}</dd>
                </div>
                <div className="shop-detail-spec">
                  <dt>Category</dt>
                  <dd>{artwork.category}</dd>
                </div>
                {createdLabel ? (
                  <div className="shop-detail-spec">
                    <dt>{isShopListing ? 'Listed' : 'Date made'}</dt>
                    <dd>{createdLabel}</dd>
                  </div>
                ) : null}
              </dl>
            </ScrollReveal>
          </div>
        </div>

        <ScrollReveal variant="fade-up" className="shop-detail-details">
          <div className="shop-detail-accordion">
            {hasDescription ? (
              <details className="shop-detail-accordion__item" open>
                <summary className="shop-detail-accordion__summary field-control">
                  About this piece
                </summary>
                <div className="shop-detail-accordion__body">
                  <p>{artwork.description}</p>
                </div>
              </details>
            ) : null}

            {isShopListing ? (
              <details className="shop-detail-accordion__item" open={!hasDescription}>
                <summary className="shop-detail-accordion__summary field-control">
                  Shipping &amp; pickup
                </summary>
                <div className="shop-detail-accordion__body">
                  <p>
                    Available for studio pickup in Calgary or delivery arranged after purchase.
                    Contact Sandra to confirm timing, packaging, and shipping options for your
                    location.
                  </p>
                </div>
              </details>
            ) : null}

            <details
              className="shop-detail-accordion__item"
              open={!hasDescription && !isShopListing}
            >
              <summary className="shop-detail-accordion__summary field-control">
                Care &amp; materials
              </summary>
              <div className="shop-detail-accordion__body">
                <p>
                  Finished with a durable seal suited to indoor display. Avoid prolonged direct
                  sunlight and excessive moisture. Each slice is natural wood, so grain and tone
                  vary slightly from the photos.
                </p>
              </div>
            </details>
          </div>
        </ScrollReveal>

        <div className="shop-detail-back">
          <Link
            href={backHref}
            className="shop-detail-back__link field-control inline-flex min-h-[44px] items-center text-sm font-semibold underline underline-offset-2"
          >
            ← Back to {catalogLabel}
          </Link>
        </div>
      </div>

      {isShopListing && !isSold ? (
        <BrowseDetailStickyBar artwork={artwork} observeId="browse-detail-cta" />
      ) : null}
    </section>
  )
}
