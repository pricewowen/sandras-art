import { Suspense } from 'react'
import type { Metadata } from 'next'
import AdminCatalogGallery from '@/components/admin/AdminCatalogGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { Button } from '@/components/ui/Button'
import ScrollReveal from '@/components/ui/ScrollReveal'

export const metadata: Metadata = {
  title: 'Portfolio works',
}

export default function AdminWorksPage() {
  return (
    <div className="admin-browse-page">
      <ScrollReveal variant="fade-up">
        <header className="page-intro admin-browse-page__intro">
          <p className="subheading">Studio desk</p>
          <div className="admin-browse-page__title-row">
            <h1 className="page-intro__title font-display">Portfolio works</h1>
            <Button
              href="/admin/artworks/new?listing=portfolio"
              className="admin-browse-page__add"
            >
              + Add Work
            </Button>
          </div>
          <p className="page-intro__lede">
            Open any work to update details, photos, or placement in your portfolio.
          </p>
        </header>
      </ScrollReveal>

      <Suspense fallback={<BrowseGalleryFallback />}>
        <AdminCatalogGallery listing="portfolio" />
      </Suspense>
    </div>
  )
}
