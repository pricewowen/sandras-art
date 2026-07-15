import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

export const metadata: Metadata = {
  title: 'Shop listings',
}

export default function AdminListingsPage() {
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
