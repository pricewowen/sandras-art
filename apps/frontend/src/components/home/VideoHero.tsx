import Link from 'next/link'
import VideoHeroMedia from '@/components/home/VideoHeroMedia'
import VideoHeroPause from '@/components/home/VideoHeroPause'
import ScrollReveal from '@/components/ui/ScrollReveal'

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
}

export default function VideoHero({
  videoSrc,
  title,
  subtitle,
  primaryCta,
  secondaryCta,
  titleAs: TitleTag = 'h1',
}: VideoHeroProps) {
  return (
    <section className="index-section index-section--hero index-section--flush video-hero" aria-label="Featured">
      <VideoHeroMedia src={videoSrc} />
      <VideoHeroPause />

      <div className="video-hero__content">
        <ScrollReveal variant="fade-up">
          <TitleTag className="video-hero__title font-display">{title}</TitleTag>
        </ScrollReveal>
        <ScrollReveal variant="fade-up" delay={120}>
          <p className="video-hero__description">{subtitle}</p>
        </ScrollReveal>
        <ScrollReveal variant="fade-up" delay={220}>
          <div className="video-hero__actions">
            {secondaryCta ? (
              <Link href={secondaryCta.href} className="btn-pill btn-pill--outline-light">
                {secondaryCta.label}
              </Link>
            ) : null}
            <Link href={primaryCta.href} className="btn-pill btn-pill--light">
              {primaryCta.label}
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
