import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import ScrollReveal from '@/components/ui/ScrollReveal'

interface HomeHeroCta {
  href: string
  label: string
  external?: boolean
}

interface HomeHeroProps {
  image: string
  imageAlt?: string
  subtitle: string
  title: string
  description?: string
  href: string
  ctaLabel: string
  secondaryCta?: HomeHeroCta
  height?: '550' | '450'
  align?: 'bottom' | 'center'
  titleAs?: 'h1' | 'h2'
}

export default function HomeHero({
  image,
  imageAlt = '',
  subtitle,
  title,
  description,
  href,
  ctaLabel,
  secondaryCta,
  height = '550',
  align = 'bottom',
  titleAs: TitleTag = 'h2',
}: HomeHeroProps) {
  // Inline minHeight so next/image fill never measures a 0-height parent before CSS arrives.
  const minHeight = height === '550' ? 360 : 292

  return (
    <section className="page-hero page-hero--flush">
      <div
        className={`hero-block hero-block--${height}`}
        style={{ minHeight }}
      >
        <div className="hero-block__media">
          <ImageWithFallback
            src={image}
            alt={imageAlt}
            fill
            className="object-cover"
            priority={height === '550'}
            sizes="100vw"
          />
          <div className="hero-block__overlay" aria-hidden />
        </div>
        <div className={`hero-block__text-wrap hero-block__text-wrap--${align}`}>
          <div className="container-page">
            <div className={`hero-block__text-content hero-block__text-content--${align}`}>
              <ScrollReveal variant="fade-up">
                <div className="hero-block__text-shadow">
                  <p className="hero-block__subtitle">{subtitle}</p>
                  <TitleTag className="hero-block__title font-display">{title}</TitleTag>
                  {description ? (
                    <p className="hero-block__description">{description}</p>
                  ) : null}
                  <div className="hero-block__actions">
                    <Link href={href} className="btn-pill btn-pill--light">
                      {ctaLabel}
                    </Link>
                    {secondaryCta ? (
                      secondaryCta.external || secondaryCta.href.startsWith('mailto:') ? (
                        <a
                          href={secondaryCta.href}
                          className="btn-pill btn-pill--light"
                          {...(secondaryCta.external
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                        >
                          {secondaryCta.label}
                        </a>
                      ) : (
                        <Link href={secondaryCta.href} className="btn-pill btn-pill--light">
                          {secondaryCta.label}
                        </Link>
                      )
                    ) : null}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
