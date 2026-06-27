import Image from 'next/image'
import Link from 'next/link'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { Artwork } from '@/types/artwork'

export type ExhibitLayout = 'feature' | 'wide' | 'narrow'

export function getExhibitLayout(index: number): ExhibitLayout {
  const mod = index % 6
  if (mod === 0) return 'feature'
  if (mod === 1 || mod === 4) return 'wide'
  return 'narrow'
}

interface PortfolioExhibitCardProps {
  artwork: Artwork
  index: number
  layout?: ExhibitLayout
}

export default function PortfolioExhibitCard({
  artwork,
  index,
  layout,
}: PortfolioExhibitCardProps) {
  const exhibitLayout = layout ?? getExhibitLayout(index)
  const href = `/portfolio/${artwork.id}`
  const exhibitNumber = String(index + 1).padStart(2, '0')

  return (
    <article className={`portfolio-exhibit-card portfolio-exhibit-card--${exhibitLayout}`}>
      <ScrollReveal variant="fade-up" delay={Math.min(index % 3, 2) * 100} once>
        <Link href={href} className="portfolio-exhibit-card__link group field-control">
        <div className="portfolio-exhibit-card__media media-hover">
          <div className="portfolio-exhibit-card__image relative">
            <Image
              src={artwork.image}
              alt={`${artwork.title}, ${artwork.medium}`}
              fill
              className="object-cover"
              sizes={
                exhibitLayout === 'feature'
                  ? '100vw'
                  : exhibitLayout === 'wide'
                    ? '(min-width: 1024px) 58vw, 100vw'
                    : '(min-width: 1024px) 42vw, 100vw'
              }
            />
          </div>
          <MediaHoverExplore label="View work" />
        </div>

        <div className="portfolio-exhibit-card__caption">
          <span className="portfolio-exhibit-card__index" aria-hidden>
            {exhibitNumber}
          </span>
          <div className="portfolio-exhibit-card__text">
            <h2 className="portfolio-exhibit-card__title font-display">{artwork.title}</h2>
            <p className="portfolio-exhibit-card__meta">
              <span>{artwork.medium}</span>
              {artwork.dimensions ? (
                <>
                  <span className="portfolio-exhibit-card__sep" aria-hidden>
                    ,
                  </span>
                  <span>{artwork.dimensions}</span>
                </>
              ) : null}
            </p>
            <p className="portfolio-exhibit-card__category">{artwork.category}</p>
          </div>
        </div>
        </Link>
      </ScrollReveal>
    </article>
  )
}
