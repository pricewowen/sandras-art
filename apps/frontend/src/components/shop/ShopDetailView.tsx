import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import ShopDetailStickyBar from '@/components/shop/ShopDetailStickyBar'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { ButtonLink } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { formatPrice } from '@/lib/formatPrice'
import type { Artwork } from '@/types/artwork'
import Link from 'next/link'

interface ShopDetailViewProps {
  artwork: Artwork
}

const trustPoints = [
  'Handcrafted in Calgary',
  'One-of-a-kind original',
  'Studio pickup or shipping arranged',
]

export default function ShopDetailView({ artwork }: ShopDetailViewProps) {
  const { className: bandClass } = homeSectionAttrs('light')
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())
  const listedLabel = artwork.listedAt
    ? new Date(artwork.listedAt).toLocaleDateString('en-CA', {
        month: 'long',
        year: 'numeric',
      })
    : null

  return (
    <section className={`${bandClass} shop-detail-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <nav className="shop-detail-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="shop-detail-breadcrumb__sep" aria-hidden>
              /
            </span>
            <Link href="/shop">Shop</Link>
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
            <ArtworkImageGallery images={artwork.images} alt={imageAlt} variant="shop" />
          </ScrollReveal>

          <div className="shop-detail-panel">
            <ScrollReveal variant="fade-up" delay={80}>
              <p className="subheading">{artwork.category}</p>
              <h1 className="shop-detail-title font-display">{artwork.title}</h1>

              <div className="shop-detail-price-block">
                <p className="shop-detail-price">{formatPrice(artwork.price)}</p>
                <p className="shop-detail-price-note">CAD. Includes studio consultation.</p>
              </div>

              <ul className="shop-detail-trust" aria-label="Purchase assurances">
                {trustPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>

              <div id="shop-detail-cta" className="shop-detail-actions">
                <ButtonLink href="/contact" className="w-full">
                  Contact to purchase
                </ButtonLink>
                <ButtonLink href="/commission" variant="secondary" className="w-full">
                  Request something custom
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
                {listedLabel ? (
                  <div className="shop-detail-spec">
                    <dt>Listed</dt>
                    <dd>{listedLabel}</dd>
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

            <details className="shop-detail-accordion__item">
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
            href="/shop"
            className="shop-detail-back__link field-control inline-flex min-h-[44px] items-center text-sm font-semibold underline underline-offset-2"
          >
            ← Back to Shop
          </Link>
        </div>
      </div>

      <ShopDetailStickyBar artwork={artwork} observeId="shop-detail-cta" />
    </section>
  )
}
