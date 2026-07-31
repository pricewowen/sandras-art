import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import MediaHoverExplore from '@/components/ui/MediaHoverExplore'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

// Two-column promo block with image and CTA used on home and detail pages.
// Presentation only. Parents pass public image paths and routes. No API fetch here.
interface FeatureRowProps {
  // Brand-colored eyebrow above the title (for example "Commissions").
  subheading: string
  title: string
  // Home hero-style rows can use h1. Nested sections stay h2.
  titleAs?: 'h1' | 'h2'
  // Public path under /images, not an artwork-service blob URL.
  image: string
  imageAlt: string
  // Optional link wrapping the image so the whole tile navigates.
  imageHref?: string
  // Shown inside MediaHoverExplore when the image is linked.
  hoverLabel?: string
  // Primary CTA destination under the copy column.
  href: string
  ctaLabel: string
  // left keeps image first in DOM. right adds feature-row--image-right for CSS order.
  imagePosition?: 'left' | 'right'
  // Alternating home band background from homeSectionAttrs.
  band: HomeBand
  // Rich text paragraphs composed by the parent page.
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
  // Image column. Linked tiles get MediaHoverExplore, plain tiles stay static.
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
              {/* hoverLabel is optional. Linked images without it still navigate via imageHref. */}
              {hoverLabel ? <MediaHoverExplore label={hoverLabel} /> : null}
            </div>
          </Link>
        ) : (
          // Unlinked image path used when the row is decorative only.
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

  // Copy column. children are rich text paragraphs from the page composer.
  const textBlock = (
    <div className="feature-row__text text-left">
      <p className="subheading">{subheading}</p>
      <TitleTag className="feature-row__title font-display">{title}</TitleTag>
      <div className="rte">{children}</div>
      <div className="feature-row__cta">
        {/* Text CTA uses href. Image may use a separate imageHref when both are set. */}
        <Link href={href} className="btn-pill btn-pill--lg btn-pill--primary feature-row__cta-btn">
          {ctaLabel}
        </Link>
      </div>
    </div>
  )

  // Reveal directions mirror column order so motion feels like the columns meet.
  const imageVariant = imagePosition === 'left' ? 'slide-left' : 'slide-right'
  const textVariant = imagePosition === 'left' ? 'slide-right' : 'slide-left'
  // Flip column order when the image sits on the right.
  const rowClass =
    imagePosition === 'right' ? 'feature-row feature-row--image-right' : 'feature-row'

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page feature-row-wrapper">
        <div className={rowClass}>
          <ScrollReveal variant={imageVariant}>{imageBlock}</ScrollReveal>
          <ScrollReveal variant={textVariant} delay={120}>
            {textBlock}
          </ScrollReveal>
        </div>
      </div>
    </section>
  )
}
