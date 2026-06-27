import ArtworkImageGallery from '@/components/artwork/ArtworkImageGallery'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { Artwork } from '@/types/artwork'
import Link from 'next/link'

interface PortfolioDetailViewProps {
  artwork: Artwork
}

export default function PortfolioDetailView({ artwork }: PortfolioDetailViewProps) {
  const { className: bandClass } = homeSectionAttrs('black', { headerOffset: true })
  const imageAlt = `${artwork.title}, ${artwork.medium}`
  const hasDescription = Boolean(artwork.description?.trim())

  const yearLabel = artwork.listedAt
    ? new Date(artwork.listedAt).getFullYear()
    : null

  return (
    <section className={`${bandClass} portfolio-detail-page`}>
      <div className="container-page portfolio-detail-page__inner">
        <ScrollReveal variant="fade-up">
          <div className="portfolio-detail-header">
            <Link
              href="/portfolio"
              className="portfolio-detail-back field-control"
            >
              ← Portfolio
            </Link>
            <p className="portfolio-detail-eyebrow subheading">{artwork.category}</p>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="fade-up" className="portfolio-detail-hero-wrap">
          <ArtworkImageGallery images={artwork.images} alt={imageAlt} variant="portfolio" />
        </ScrollReveal>

        <ScrollReveal variant="fade-up" delay={120} className="portfolio-detail-plaque">
          <h1 className="portfolio-detail-title font-display">{artwork.title}</h1>
          <p className="portfolio-detail-medium">{artwork.medium}</p>

          <div className="portfolio-detail-meta">
            {artwork.dimensions ? <span>{artwork.dimensions}</span> : null}
            {artwork.dimensions && yearLabel ? (
              <span className="portfolio-detail-meta__sep" aria-hidden>
                ,
              </span>
            ) : null}
            {yearLabel ? <span>{yearLabel}</span> : null}
            {!artwork.dimensions && !yearLabel ? (
              <span>Studio archive</span>
            ) : null}
          </div>

          {hasDescription ? (
            <div className="portfolio-detail-statement">
              <p>{artwork.description}</p>
            </div>
          ) : null}

          <div className="portfolio-detail-actions">
            <Link href="/commission" className="portfolio-detail-action field-control">
              Request something similar
            </Link>
            <Link href="/shop" className="portfolio-detail-action field-control">
              Browse available work
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
