// About page with alternating bands, studio process steps, and JSON-LD schema.
// Static marketing content only. No artwork-service or auth fetch on this route.
// CTAs go to /commission (form, then validate, then create via gateway) and /portfolio or /shop.
import type { Metadata } from 'next'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import AboutPersonSchema from '@/components/about/AboutPersonSchema'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

// Open Graph profile metadata for search and social previews.
export const metadata: Metadata = publicPageMetadata({
  title: 'About',
  description:
    'Meet Calgary wood mosaic artist Sandra Armstrong. Explore her studio process, natural materials, wall panels, and custom commission options in Alberta.',
  path: '/about',
  ogType: 'profile',
})

// Three-step studio process images shown in the making section.
const makingStages = [
  {
    title: 'Start with the board',
    caption:
      'A blank round backer waits on the bench. Selected wood slices sit beside it, sorted by grain and tone for this piece.',
    image: '/images/about/about-progress-01.png',
    alt: 'Empty round mosaic board on a workbench with wood slices beside it',
  },
  {
    title: 'Fill the field',
    caption:
      'The same board, halfway done. Slices are set one by one until the rings lock into a calm, balanced pattern.',
    image: '/images/about/about-progress-02.png',
    alt: 'Same round mosaic board partly filled with wood slices',
  },
  {
    title: 'Seal for the wall',
    caption:
      'The same piece, finished. The surface is sanded smooth and sealed so the wood stays protected and readable indoors.',
    image: '/images/about/about-progress-03.png',
    alt: 'Same round mosaic board fully completed and sealed',
  },
]

// Material blurbs paired with the sourcing section list.
const woods = [
  {
    name: 'Walnut',
    note: 'Deep chocolate tones from local salvage. I use them for contrast and weight in the field.',
  },
  {
    name: 'Birch and maple',
    note: 'Lighter rings that open the field. They keep large panels from feeling heavy on the wall.',
  },
  {
    name: 'Epoxy',
    note: 'Low-VOC resin for rivers and inlays. It gives a clear, durable seam where the mosaic needs it.',
  },
]

export default function AboutPage() {
  // Alternating light and dark bands match the home page section rhythm.
  const light = homeSectionAttrs('light').className
  const dark = homeSectionAttrs('dark').className

  return (
    <div className="about-page">
      {/* JSON-LD Person schema for SEO. Rendered once in the document head path. */}
      <AboutPersonSchema />

      {/* Hero band with portrait and primary CTAs. */}
      <section className={`${light} about-meet`} aria-labelledby="about-meet-heading">
        <div className="container-page about-meet__grid">
          <ScrollReveal variant="slide-left" className="about-meet__media-reveal">
            {/* Priority image so LCP paints the studio portrait first. */}
            <div className="about-meet__media">
              <ImageWithFallback
                src="/images/about/about-meet.png"
                alt="Sandra Armstrong beside a wood mosaic panel in her Calgary studio"
                fill
                priority
                className="object-cover"
                sizes="(min-width: 900px) 52vw, 100vw"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right" delay={100}>
            <div className="about-meet__copy">
              <p className="subheading">Sandra Armstrong</p>
              <h1 id="about-meet-heading" className="about-meet__title font-display">
                About me
              </h1>
              <p className="about-meet__lead">
                I make one-of-a-kind wall panels, furniture inlays, and custom
                installs from tree-ring cross-sections. Each piece is built by
                hand in my studio.
              </p>
              <p className="about-meet__body">
                Collectors and designers come here to meet the person behind the
                work. You can see where the wood comes from, how a mosaic is
                made, and what it feels like to commission for a real room.
              </p>
              {/* Commission CTA goes to the public form. Portfolio opens browse only. */}
              <div className="about-meet__actions">
                <Link
                  href="/commission"
                  className="btn-pill btn-pill--lg btn-pill--primary feature-row__cta-btn"
                >
                  Request a commission
                </Link>
                <Link
                  href="/portfolio"
                  className="btn-pill btn-pill--lg btn-pill--secondary feature-row__cta-btn"
                >
                  View portfolio
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Dark band with artist statement and ring detail photo. */}
      <section className={`${dark} about-statement`} aria-labelledby="about-statement-heading">
        <div className="container-page about-statement__grid">
          <ScrollReveal variant="fade-up">
            <div className="about-statement__copy">
              <p className="subheading">Artist statement</p>
              <h2 id="about-statement-heading" className="about-statement__title font-display">
                Every ring was a year. I build with that time.
              </h2>
              <p className="about-statement__body">
                I work with salvaged and sustainably sourced hardwood. I arrange
                slices so growth lines move across the panel like a quiet
                landscape.
              </p>
              <p className="about-statement__body">
                I want people to slow down in front of a piece. They should see
                more than a pattern. They should see wood with memory. That
                patience is the work.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={120} className="about-statement__media-reveal">
            <div className="about-statement__media">
              <ImageWithFallback
                src="/images/about/about-rings.png"
                alt="Close-up of tree-ring growth lines in a wood mosaic"
                fill
                className="object-cover"
                sizes="(min-width: 900px) 42vw, 100vw"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Ordered steps with progress photography from makingStages. */}
      <section className={`${light} about-making`} aria-labelledby="about-making-heading">
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="about-block-header">
              <p className="subheading">Studio practice</p>
              <h2 id="about-making-heading" className="about-block-header__title font-display">
                How a piece is made
              </h2>
            </header>
          </ScrollReveal>

          <ol className="about-making__steps">
            {makingStages.map((stage, index) => (
              <li key={stage.title} className="about-making__step">
                {/* Staggered reveal. once keeps the step visible after scroll past. */}
                <ScrollReveal variant="fade-up" delay={index * 80} once>
                  <div className="about-making__step-media">
                    <ImageWithFallback
                      src={stage.image}
                      alt={stage.alt}
                      fill
                      className="object-cover"
                      sizes="(min-width: 900px) 30vw, 100vw"
                    />
                  </div>
                  <p className="about-making__step-index">Step {index + 1}</p>
                  <h3 className="about-making__step-title font-display">{stage.title}</h3>
                  <p className="about-making__step-copy">{stage.caption}</p>
                </ScrollReveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Materials list beside studio shelf photography. */}
      <section className={`${dark} about-woods`} aria-labelledby="about-woods-heading">
        <div className="container-page about-woods__grid">
          <ScrollReveal variant="slide-left" className="about-woods__media-reveal">
            <div className="about-woods__media">
              <ImageWithFallback
                src="/images/about/about-materials-studio.png"
                alt="Hardwood boards and sorted tree-ring wood slices on studio shelves"
                fill
                className="object-cover"
                sizes="(min-width: 900px) 48vw, 100vw"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right" delay={100}>
            <div className="about-woods__copy">
              <p className="subheading">Sourcing</p>
              <h2 id="about-woods-heading" className="about-woods__title font-display">
                Materials with a source
              </h2>
              <p className="about-woods__lede">
                Grain leads the design. Finishes stay quiet so the wood stays
                the focus.
              </p>
              {/* Static woods copy. Not loaded from artwork-service. */}
              <ul className="about-woods__list">
                {woods.map((wood) => (
                  <li key={wood.name} className="about-woods__item">
                    <h3 className="about-woods__name font-display">{wood.name}</h3>
                    <p className="about-woods__note">{wood.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Closing CTA band. Commission create and shop browse. */}
      <section className={`${light} about-invite`} aria-labelledby="about-invite-heading">
        <div className="container-page about-invite__grid">
          <ScrollReveal variant="fade-up">
            <div className="about-invite__copy">
              <p className="subheading">Work with me</p>
              <h2 id="about-invite-heading" className="about-invite__title font-display">
                Bring a mosaic into your space
              </h2>
              <p className="about-invite__lede">
                Share a size, a wood preference, and the feeling you want on the
                wall. I work with homeowners and designers across Calgary and
                Alberta.
              </p>
              <div className="about-invite__actions">
                <Link
                  href="/commission"
                  className="btn-pill btn-pill--lg btn-pill--primary feature-row__cta-btn"
                >
                  Request a commission
                </Link>
                <Link href="/shop" className="btn-pill btn-pill--lg btn-pill--secondary feature-row__cta-btn">
                  Shop originals
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={120} className="about-invite__media-reveal">
            <div className="about-invite__media">
              <ImageWithFallback
                src="/images/about/about-invite.png"
                alt="Round wood mosaic panel hanging in a warm living room"
                fill
                className="object-cover"
                sizes="(min-width: 900px) 50vw, 100vw"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
