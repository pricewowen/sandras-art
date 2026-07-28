import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

// Document title for the shop listings catalog desk route.
// Root admin JWT gate already ran in /admin/layout.tsx.
// Data hop: AdminCatalogPage then AdminCatalogGallery then getArtworks listing=shop.
export const metadata: Metadata = {
  title: 'Shop listings',
}

export default function AdminListingsPage() {
  // Thin shell pins listing=shop into shared AdminCatalogPage.
  // Catalog page loads shop artworks then edit links go to /admin/artworks/[id]/edit.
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
