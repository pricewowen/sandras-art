import Image from 'next/image'
import Link from 'next/link'
import VideoHeroMedia from '@/components/home/VideoHeroMedia'
import VideoHeroPause from '@/components/home/VideoHeroPause'
import ScrollReveal from '@/components/ui/ScrollReveal'

// Full-width looping video hero for the home page.
// VideoHeroMedia owns the shared video node. VideoHeroPause toggles playback on that same node.
interface VideoHeroCta {
  // Public route for the pill link (for example /shop or /portfolio).
  href: string
  label: string
}

interface VideoHeroProps {
  // Path under public, passed into the shared video element.
  videoSrc: string
  title: string
  subtitle: string
  primaryCta: VideoHeroCta
  secondaryCta?: VideoHeroCta
  // Home uses h1. Nested reuse can demote to h2.
  titleAs?: 'h1' | 'h2'
  // When true, title becomes the brand logo image with title as alt text.
  titleLogo?: boolean
}

export default function VideoHero({
  videoSrc,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  titleAs: TitleTag = 'h1',
  titleLogo = false,
}: VideoHeroProps) {
  return (
    <section className="page-hero page-hero--flush video-hero" aria-label="Featured">
      {/* Shared video node from videoHeroState, reused across navigations. */}
      <VideoHeroMedia src={videoSrc} />
      {/* Pause control reads playback state from the same shared video element. */}
      <VideoHeroPause />

      <div className="video-hero__content">
        <ScrollReveal variant="fade-up">
          {titleLogo ? (
            // Brand mark replaces the text title. title string becomes the image alt.
            <TitleTag className="video-hero__title video-hero__title--logo">
              <Image
                src="/images/brand/logo-v2.png"
                alt={title}
                width={1442}
                height={521}
                className="video-hero__logo"
                priority
                loading="eager"
              />
            </TitleTag>
          ) : (
            <TitleTag className="video-hero__title font-display">{title}</TitleTag>
          )}
        </ScrollReveal>
        <ScrollReveal variant="fade-up" delay={120}>
          <p className="video-hero__description">{subtitle}</p>
        </ScrollReveal>
        <ScrollReveal variant="fade-up" delay={220}>
          <div className="video-hero__actions">
            {/* Secondary CTA paints as the filled primary pill when present (Shop on home). */}
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className="btn-pill btn-pill--lg btn-pill--primary video-hero__cta"
              >
                {secondaryCta.label}
              </Link>
            ) : null}
            {/* Primary CTA stays the outline pill so Shop can read as the stronger action. */}
            <Link href={primaryCta.href} className="btn-pill btn-pill--lg btn-pill--secondary video-hero__cta">
              {primaryCta.label}
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
