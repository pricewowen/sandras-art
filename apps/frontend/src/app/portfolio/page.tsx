import { Suspense } from 'react'
import type { Metadata } from 'next'
import BrowseGallery from '@/components/browse/BrowseGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

export const metadata: Metadata = {
  title: 'Portfolio',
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
              Finished commissions and past studio work.
            </p>
          </header>
        </ScrollReveal>

        <Suspense fallback={<BrowseGalleryFallback />}>
          <BrowseGallery mode="portfolio" />
        </Suspense>
      </div>
    </section>
  )
}
