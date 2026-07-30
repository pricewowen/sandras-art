import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

// Static links to portfolio, shop, and commission entry points.
// Images are studio photos under public/images/explore, not API artworks.
// href values are public routes. No gateway or catalog fetch happens here.
const collections = [
  {
    title: 'Portfolio',
    eyebrow: 'Studio archive',
    description: 'Past commissions and installs',
    // Shown inside MediaHoverExplore on image hover.
    hoverLabel: 'View Portfolio',
    href: '/portfolio',
    image: '/images/explore/explore-portfolio.png',
    alt: 'Multiple tree-ring wood mosaic panels on a gallery wall',
  },
  {
    title: 'Shop',
    eyebrow: 'Ready to purchase',
    description: 'Originals available to buy',
    hoverLabel: 'Shop Pieces',
    href: '/shop',
    image: '/images/explore/explore-shop.png',
    alt: 'Finished wood mosaic panels displayed on a studio shelf',
  },
  {
    title: 'Commissions',
    eyebrow: 'Built with you',
    description: 'Custom work made to order',
    hoverLabel: 'Start Custom',
    // Commission form is client-side. Gateway call happens only on submit there.
    href: '/commission',
    image: '/images/explore/explore-commissions.png',
    alt: 'Empty custom backing board on an easel ready for a commission',
  },
]

export default function CategoryCollections({ band }: { band: HomeBand }) {
  return (
    // band spreads home-band light or dark classes onto this section.
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <div className="section-header">
            <h2 className="section-header__title font-display">Explore the work</h2>
            <p className="section-header__description">
              Explore the portfolio, shop originals, or request a commission.
            </p>
          </div>
        </ScrollReveal>
        {/* Three static entry tiles. href values match the public catalog and commission routes. */}
        <ul className="collection-grid">
          {collections.map((item, index) => (
            <li key={item.title}>
              {/* Stagger each tile so the three columns reveal in sequence. */}
              <ScrollReveal variant="fade-up" delay={index * 120}>
                <Link href={item.href} className="collection-item">
                  <div className="collection-item__image media-hover">
                    {/* Public explore images, not API artwork blob URLs. */}
                    <ImageWithFallback
                      src={item.image}
                      alt={item.alt}
                      fill
                      className="object-cover"
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                    {/* Hover label is marketing copy only. Click still uses href. */}
                    <MediaHoverExplore label={item.hoverLabel} />
                  </div>
                  <span className="collection-item__meta">
                    <span className="collection-item__eyebrow">{item.eyebrow}</span>
                    <span className="collection-item__title font-display">{item.title}</span>
                    <span className="collection-item__description">{item.description}</span>
                  </span>
                </Link>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
