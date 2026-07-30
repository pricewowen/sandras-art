// Page wrapper for /shop and /portfolio catalog routes.
// Parent RSC parses URL filters and ?page=, then loadBrowseSeed for one server page + facets.
// That seed becomes initialSeed here so BrowseGallery can paint without a blank first fetch.
// Later filter or page changes soft-update the query string via history.replaceState in useCatalogBrowse.
// Soft replace keeps this RSC mounted. The hook then refetches one server page + facets only.
import { Suspense } from 'react'

import BrowseGallery from '@/components/browse/BrowseGallery'
import { BrowseGalleryResultsFallback } from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { BrowseSeedLoad } from '@/lib/search/catalog'
import type { ArtworkListing } from '@/types'

type CatalogBrowsePageProps = {
  mode: ArtworkListing
  subheading: string
  title: string
  lede: string
  /** Server-fetched first page + facets for the current searchParams. */
  initialSeed: BrowseSeedLoad
}

export default function CatalogBrowsePage({
  mode,
  subheading,
  title,
  lede,
  initialSeed,
}: CatalogBrowsePageProps) {
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={bandClass}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="page-intro">
            <p className="subheading">{subheading}</p>
            <h1 className="page-intro__title font-display">{title}</h1>
            <p className="page-intro__lede">{lede}</p>
          </header>
        </ScrollReveal>

        {/* Suspense covers useSearchParams hydration. Results-only skeleton (intro already above). */}
        <Suspense fallback={<BrowseGalleryResultsFallback />}>
          <BrowseGallery mode={mode} initialSeed={initialSeed} />
        </Suspense>
      </div>
    </section>
  )
}
