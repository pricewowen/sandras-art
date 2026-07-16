import { Suspense } from 'react'
import AdminCatalogGallery from '@/components/admin/AdminCatalogGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { Button } from '@/components/ui/Button'
import type { ArtworkListing } from '@/types'

type AdminCatalogPageProps = {
  listing: ArtworkListing
  title: string
  lede: string
  addLabel: string
  addHref: string
}

export default function AdminCatalogPage({
  listing,
  title,
  lede,
  addLabel,
  addHref,
}: AdminCatalogPageProps) {
  // Suspense wraps the gallery so searchParams-driven browse can suspend.
  return (
    <div className="admin-browse-page">
      <header className="page-intro admin-browse-page__intro">
        <p className="subheading">Studio desk</p>
        <div className="admin-browse-page__title-row">
          <h1 className="page-intro__title font-display">{title}</h1>
          <Button href={addHref} className="admin-browse-page__add">
            {addLabel}
          </Button>
        </div>
        <p className="page-intro__lede">{lede}</p>
      </header>

      <Suspense fallback={<BrowseGalleryFallback />}>
        <AdminCatalogGallery listing={listing} />
      </Suspense>
    </div>
  )
}
