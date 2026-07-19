import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

interface FeatureRowProps {
  subheading: string
  title: string
  titleAs?: 'h1' | 'h2'
  image: string
  imageAlt: string
  imageHref?: string
  hoverLabel?: string
  href: string
  ctaLabel: string
  imagePosition?: 'left' | 'right'
  band: HomeBand
  children: React.ReactNode
}

export default function FeatureRow({
  subheading,
  title,
  titleAs: TitleTag = 'h2',
  image,
  imageAlt,
  imageHref,
  hoverLabel,
  href,
  ctaLabel,
  imagePosition = 'left',
  band,
  children,
}: FeatureRowProps) {
  const imageBlock = (
    <div className="feature-row__images">
      <div className="feature-row__first-image">
        {imageHref ? (
          <Link href={imageHref} className="block">
            <div className="media-hover relative aspect-square w-full">
              <ImageWithFallback
                src={image}
                alt={imageAlt}
                fill
                className="object-cover"
                sizes="(min-width: 769px) 50vw, 100vw"
              />
              {hoverLabel ? <MediaHoverExplore label={hoverLabel} /> : null}
            </div>
          </Link>
        ) : (
          <div className="relative aspect-square w-full overflow-hidden">
            <ImageWithFallback
              src={image}
              alt={imageAlt}
              fill
              className="object-cover"
              sizes="(min-width: 769px) 50vw, 100vw"
            />
          </div>
        )}
      </div>
    </div>
  )

  const textBlock = (
    <div className="feature-row__text text-left">
      <p className="subheading">{subheading}</p>
      <TitleTag className="feature-row__title font-display">{title}</TitleTag>
      <div className="rte">{children}</div>
      <div className="feature-row__cta">
        <Link href={href} className="btn-pill btn-pill--primary feature-row__cta-btn">
          {ctaLabel}
        </Link>
      </div>
    </div>
  )

  const imageVariant = imagePosition === 'left' ? 'slide-left' : 'slide-right'
  const textVariant = imagePosition === 'left' ? 'slide-right' : 'slide-left'

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page feature-row-wrapper">
        <div className="feature-row">
          {imagePosition === 'left' ? (
            <>
              <ScrollReveal variant={imageVariant}>{imageBlock}</ScrollReveal>
              <ScrollReveal variant={textVariant} delay={120}>
                {textBlock}
              </ScrollReveal>
            </>
          ) : (
            <>
              <ScrollReveal variant={textVariant}>{textBlock}</ScrollReveal>
              <ScrollReveal variant={imageVariant} delay={120}>
                {imageBlock}
              </ScrollReveal>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
