import Image from 'next/image'
import Link from 'next/link'
import VideoHeroMedia from '@/components/home/VideoHeroMedia'
import VideoHeroPause from '@/components/home/VideoHeroPause'
import ScrollReveal from '@/components/ui/ScrollReveal'

// Full-width looping video hero for the home page
interface VideoHeroCta {
  href: string
  label: string
}

interface VideoHeroProps {
  videoSrc: string
  title: string
  subtitle: string
  primaryCta: VideoHeroCta
  secondaryCta?: VideoHeroCta
  titleAs?: 'h1' | 'h2'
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
      <VideoHeroMedia src={videoSrc} />
      <VideoHeroPause />

      <div className="video-hero__content">
        <ScrollReveal variant="fade-up">
          {titleLogo ? (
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
            {secondaryCta ? (
              <Link
                href={secondaryCta.href}
                className="btn-pill btn-pill--lg btn-pill--primary video-hero__cta"
              >
                {secondaryCta.label}
              </Link>
            ) : null}
            <Link href={primaryCta.href} className="btn-pill btn-pill--lg btn-pill--secondary video-hero__cta">
              {primaryCta.label}
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
