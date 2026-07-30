// Page wrapper for /shop and /portfolio catalog routes.
// Parent RSC parses URL filters and ?page=, then loadBrowseSeed for one server page + facets.
// That seed becomes initialSeed here so BrowseGallery can paint without a blank first fetch.
// Later URL changes (filters or page) go through useCatalogBrowse and refetch the same way.
import { Suspense } from 'react'

import BrowseGallery from '@/components/browse/BrowseGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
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

        {/* Suspense covers useSearchParams hydration. Fallback mirrors the browse layout. */}
        <Suspense fallback={<BrowseGalleryFallback />}>
          <BrowseGallery mode={mode} initialSeed={initialSeed} />
        </Suspense>
      </div>
    </section>
  )
}
