import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

// Document title for the shop listings catalog desk route.
export const metadata: Metadata = {
  title: 'Shop listings',
}

export default function AdminListingsPage() {
  // Thin shell pins listing shop into shared admin catalog page.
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
