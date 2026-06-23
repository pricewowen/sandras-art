import PortfolioGallery from '@/components/portfolio/PortfolioGallery'
import SectionHeader from '@/components/ui/SectionHeader'

export default function PortfolioPage() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <SectionHeader
          titleAs="h1"
          title="Portfolio"
          description="A selection of past wall panels, tables, and installations — examples of Sandra's work and craft."
        />
        <PortfolioGallery />
      </div>
    </section>
  )
}
