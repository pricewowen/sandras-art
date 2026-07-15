import { Suspense } from 'react'
import BrowseGallery from '@/components/browse/BrowseGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import type { CatalogMode } from '@/lib/browse/browseQuery'

type CatalogBrowsePageProps = {
  mode: CatalogMode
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
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} browse-page`}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <header className="page-intro">
            <p className="subheading">{subheading}</p>
            <h1 className="page-intro__title font-display">{title}</h1>
            <p className="page-intro__lede">{lede}</p>
          </header>
        </ScrollReveal>

        <Suspense fallback={<BrowseGalleryFallback />}>
          <BrowseGallery mode={mode} />
        </Suspense>
      </div>
    </section>
  )
}
