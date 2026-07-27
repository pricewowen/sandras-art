import { Suspense } from 'react'
import BrowseGallery from '@/components/browse/BrowseGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { ArtworkListing } from '@/types'

// Page wrapper for /shop and /portfolio catalog routes.
// mode goes to BrowseGallery then useCatalogBrowse then getArtworks.
type CatalogBrowsePageProps = {
  mode: ArtworkListing
  subheading: string
  title: string
  lede: string
}

export default function CatalogBrowsePage({
  mode,
  subheading,
  title,
  lede,
}: CatalogBrowsePageProps) {
  // Reuse home band light chrome so catalog pages match the public site.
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

        <Suspense fallback={<BrowseGalleryFallback />}>
          {/* BrowseGallery fetches via useCatalogBrowse and renders the mapped grid. */}
          <BrowseGallery mode={mode} />
        </Suspense>
      </div>
    </section>
  )
}
