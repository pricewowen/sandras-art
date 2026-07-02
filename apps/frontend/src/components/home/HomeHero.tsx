import Image from 'next/image'
import Link from 'next/link'
import ScrollReveal from '@/components/ui/ScrollReveal'

interface HomeHeroProps {
  image: string
  imageAlt?: string
  subtitle: string
  title: string
  href: string
  ctaLabel: string
  height?: '550' | '450'
  align?: 'bottom' | 'center'
  inverse?: boolean
  titleAs?: 'h1' | 'h2'
}

export default function HomeHero({
  image,
  imageAlt = '',
  subtitle,
  title,
  href,
  ctaLabel,
  height = '550',
  align = 'bottom',
  inverse = false,
  titleAs: TitleTag = 'h2',
}: HomeHeroProps) {
  return (
    <section
      className={`index-section index-section--hero index-section--flush${height === '450' ? ' index-section--hero-short' : ''}`}
    >
      <div className={`hero-block hero-block--${height}`}>
        <div className="hero-block__media">
          <Image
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
                  <div className="hero-block__link">
                    <Link
                      href={href}
                      className={`btn-pill${inverse ? ' btn-pill--outline-light' : ' btn-pill--light'}`}
                    >
                      {ctaLabel}
                    </Link>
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
