import { Suspense } from 'react'
import { homeSectionAttrs } from '@/components/home/homeBand'
import BrowseGallery from '@/components/browse/BrowseGallery'
import ScrollReveal from '@/components/ui/ScrollReveal'

function GalleryFallback() {
  return (
    <div className="browse-layout">
      <div className="browse-sidebar browse-sidebar--skeleton" aria-hidden>
        <div className="skeleton h-64 w-full rounded-md" />
      </div>
      <ul className="product-grid product-grid--uniform browse-grid-wrap">
        {[1, 2, 3, 4].map((key) => (
          <li key={key}>
            <div className="card-border overflow-hidden">
              <div className="skeleton aspect-square" />
              <div className="space-y-2 p-4">
                <div className="skeleton h-5 w-2/3 rounded-md" />
                <div className="skeleton h-4 w-1/3 rounded-md" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function PortfolioPage() {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} browse-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="page-intro">
            <p className="subheading">Studio archive</p>
            <h1 className="page-intro__title font-display">Portfolio</h1>
            <p className="page-intro__lede">
              Past work from the studio. Sort by when pieces were made, or filter by date range,
              size, category, or material.
            </p>
          </header>
        </ScrollReveal>

        <Suspense fallback={<GalleryFallback />}>
          <BrowseGallery mode="portfolio" />
        </Suspense>
      </div>
    </section>
  )
}
