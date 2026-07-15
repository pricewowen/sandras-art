import { Suspense } from 'react'
import AdminCatalogGallery from '@/components/admin/AdminCatalogGallery'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { Button } from '@/components/ui/Button'
import ScrollReveal from '@/components/ui/ScrollReveal'

export default function AdminShopPage() {
  return (
    <div className="admin-browse-page">
      <ScrollReveal variant="fade-up">
        <header className="page-intro admin-browse-page__intro">
          <p className="subheading">Studio desk</p>
          <div className="admin-browse-page__title-row">
            <h1 className="page-intro__title font-display">Edit shop</h1>
            <Button href="/admin/artworks/new?listing=shop" className="admin-browse-page__add">
              + Add Listing
            </Button>
          </div>
          <p className="page-intro__lede">
            Open a listing to update price, photos, availability, or mark it sold.
          </p>
        </header>
      </ScrollReveal>

      <Suspense fallback={<BrowseGalleryFallback />}>
        <AdminCatalogGallery listing="shop" />
      </Suspense>
    </div>
  )
}
