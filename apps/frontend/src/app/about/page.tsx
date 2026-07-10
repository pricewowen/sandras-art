import type { Metadata } from 'next'
import AboutPersonSchema from '@/components/about/AboutPersonSchema'
import AboutProcessSection from '@/components/about/AboutProcessSection'
import FeatureRow from '@/components/home/FeatureRow'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Sandra Armstrong',
  description:
    'Meet Sandra Armstrong, a Calgary wood mosaic artist. Learn about her studio process, materials, and bespoke wall panels, furniture inlays, and installations across Alberta.',
  openGraph: {
    title: 'About Sandra Armstrong | Wood Mosaic Artist in Calgary',
    description:
      'Calgary-based artist creating bespoke wood mosaic wall panels and custom installations from natural tree-ring cross-sections.',
    type: 'profile',
  },
}

const clientBlocks = [
  {
    title: 'Homeowners',
    copy: 'Residential clients seeking one-of-a-kind wall art and furniture accents for living spaces.',
  },
  {
    title: 'Designers & businesses',
    copy: 'Interior designers, offices, and hospitality spaces across Calgary and Alberta.',
  },
  {
    title: 'Collectors',
    copy: 'Clients who value natural materials, handcraft, and pieces with a story behind them.',
  },
]

const materials = [
  { material: 'Walnut', source: 'Local salvage', finish: 'Satin seal' },
  { material: 'Birch', source: 'Regional suppliers', finish: 'Matte oil' },
  { material: 'Epoxy', source: 'Low-VOC resin', finish: 'Gloss inlay' },
]

export default function AboutPage() {
  const lightBand = homeSectionAttrs('light').className
  const darkBand = homeSectionAttrs('dark').className

  return (
    <div className="about-page">
      <AboutPersonSchema />

      <FeatureRow
        band="light"
        subheading="About"
        titleAs="h1"
        title="Sandra Armstrong"
        image="/images/studio/artist-workbench.png"
        imageAlt="Sandra Armstrong working with wood mosaic pieces in her Calgary studio"
        imageHref="/portfolio"
        hoverLabel="View portfolio"
        href="/commission"
        ctaLabel="Request a commission"
        imagePosition="right"
      >
        <p>
          Sandra Armstrong is a Calgary wood mosaic artist who creates wall panels, furniture
          inlays, and custom installations from tree-ring cross-sections. Each piece is shaped by
          hand in her studio.
        </p>
        <p>
          Her work celebrates growth, texture, and the warmth of natural wood, using salvaged and
          sustainably sourced materials arranged into patterns that honour the tree&apos;s story.
        </p>
      </FeatureRow>

      <AboutProcessSection />

      <section
        className={`${lightBand} about-audience`}
        aria-labelledby="about-audience-heading"
      >
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="about-section-header">
              <p className="subheading">Collaborations</p>
              <h2 id="about-audience-heading" className="about-section-header__title font-display">
                Who Sandra works with
              </h2>
              <p className="about-section-header__lede">
                Bespoke wood mosaic work for clients across Calgary and Alberta, from private
                homes to commercial spaces.
              </p>
            </header>
          </ScrollReveal>

          <ul className="about-audience-grid">
            {clientBlocks.map((block, index) => (
              <li key={block.title}>
                <ScrollReveal variant="fade-up" delay={index * 80} once>
                  <article className="about-audience-card">
                    <h3 className="about-audience-card__title font-display">{block.title}</h3>
                    <p className="about-audience-card__copy">{block.copy}</p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={`${darkBand} about-materials`}
        aria-labelledby="about-materials-heading"
      >
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="about-section-header">
              <p className="subheading">Sourcing</p>
              <h2 id="about-materials-heading" className="about-section-header__title font-display">
                Materials &amp; finishes
              </h2>
              <p className="about-section-header__lede">
                Salvaged and sustainably sourced wood, finished for durability and indoor display.
              </p>
            </header>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={100}>
            <div className="about-materials-table-wrap hidden md:block">
              <table className="about-materials-table">
                <thead>
                  <tr>
                    <th scope="col">Material</th>
                    <th scope="col">Source</th>
                    <th scope="col">Finish</th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map((row) => (
                    <tr key={row.material}>
                      <td>{row.material}</td>
                      <td>{row.source}</td>
                      <td>{row.finish}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="about-materials-cards md:hidden">
              {materials.map((row) => (
                <li key={row.material}>
                  <article className="about-materials-card">
                    <h3 className="about-materials-card__title font-display">{row.material}</h3>
                    <dl className="about-materials-card__details">
                      <div>
                        <dt>Source</dt>
                        <dd>{row.source}</dd>
                      </div>
                      <div>
                        <dt>Finish</dt>
                        <dd>{row.finish}</dd>
                      </div>
                    </dl>
                  </article>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      <section className={`${lightBand} about-cta`} aria-labelledby="about-cta-heading">
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <div className="about-cta__inner">
              <p className="subheading">Get in touch</p>
              <h2 id="about-cta-heading" className="about-cta__title font-display">
                Start a conversation
              </h2>
              <p className="about-cta__lede">
                Explore the shop or discuss a custom commission. Studio visits in Calgary are
                welcome by appointment.
              </p>
              <div className="about-cta__actions">
                <Link
                  href="/portfolio"
                  className="btn-pill btn-pill--primary field-control"
                >
                  View portfolio
                </Link>
                <Link
                  href="/shop"
                  className="btn-pill btn-pill--dark field-control"
                >
                  Shop originals
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
