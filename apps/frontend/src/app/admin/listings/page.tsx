import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

// Document title for the shop listings catalog desk route.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN.
// Data hop: AdminCatalogPage then AdminCatalogGallery then getArtworks listing=shop via BFF.
export const metadata: Metadata = {
  title: 'Shop listings',
}

export default function AdminListingsPage() {
  // Thin shell pins listing=shop into shared AdminCatalogPage.
  // Catalog page loads shop artworks through /api/v1 then edit links go to /admin/artworks/[id]/edit.
  // Public list GETs soft-fail empty. Multipart create and update still need the admin JWT cookie.
  return (
    <AdminCatalogPage
      listing="shop"
      title="Shop listings"
      lede="Edit details, photos, and availability."
      addLabel="Add listing"
      addHref="/admin/artworks/new?listing=shop"
    />
  )
}
