// Server shell for shop listings and portfolio works admin catalog pages.
// Suspense wraps client gallery while URL browse params hydrate.
// listing becomes the artwork API listingType filter inside AdminCatalogGallery.
// Data hop continues in AdminCatalogGallery: BFF session cookie then /api/v1 then gateway :8082.
import { Suspense } from 'react'
import AdminCatalogGallery from '@/components/admin/AdminCatalogGallery'
import AdminCatalogGalleryFallback from '@/components/admin/AdminCatalogGalleryFallback'
import { Button } from '@/components/ui/Button'
import type { ArtworkListing } from '@/types'

type AdminCatalogPageProps = {
  // shop or portfolio drives artwork API listingType filter.
  listing: ArtworkListing
  title: string
  lede: string
  addLabel: string
  // Links to multipart create form with matching listing query param.
  addHref: string
}

export default function AdminCatalogPage({
  listing,
  title,
  lede,
  addLabel,
  addHref,
}: AdminCatalogPageProps) {
  return (
    <div className="admin-browse-page">
      <header className="page-intro admin-browse-page__intro">
        <p className="subheading">Studio desk</p>
        <div className="admin-browse-page__title-row">
          <h1 className="page-intro__title font-display">{title}</h1>
          <Button href={addHref} variant="primary" size="lg">
            {addLabel}
          </Button>
        </div>
        <p className="page-intro__lede">{lede}</p>
      </header>

      <Suspense fallback={<AdminCatalogGalleryFallback />}>
        {/* Client gallery loads catalog via BFF session then gateway. */}
        <AdminCatalogGallery
          listing={listing}
          addLabel={addLabel}
          addHref={addHref}
        />
      </Suspense>
    </div>
  )
}
