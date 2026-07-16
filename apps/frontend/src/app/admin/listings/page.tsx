import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

export const metadata: Metadata = {
  title: 'Shop listings',
}

export default function AdminListingsPage() {
  // Thin shell pins listing=shop into the shared admin catalog page.
  return (
    <AdminCatalogPage
      listing="shop"
      title="Shop listings"
      lede="Open any listing to update price, photos, availability, or mark it sold."
      addLabel="+ Add Listing"
      addHref="/admin/artworks/new?listing=shop"
    />
  )
}
