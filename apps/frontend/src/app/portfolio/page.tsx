import { homeSectionAttrs } from '@/components/home/homeBand'
import PortfolioGallery from '@/components/portfolio/PortfolioGallery'
import ScrollReveal from '@/components/ui/ScrollReveal'

export default function PortfolioPage() {
  const { className: bandClass } = homeSectionAttrs('dark')

  return (
    <section className={`${bandClass} portfolio-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="portfolio-intro">
            <p className="subheading">Selected works</p>
            <h1 className="portfolio-intro__title font-display">Portfolio</h1>
            <p className="portfolio-intro__lede">
              A curated exhibition of past wall panels, tables, and installations. Each piece is
              an archive of Sandra&apos;s craft, material study, and studio practice.
            </p>
          </header>
        </ScrollReveal>

        <PortfolioGallery />
      </div>
    </section>
  )
}
