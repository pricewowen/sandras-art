import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

export const metadata: Metadata = {
  title: 'Portfolio works',
}

export default function AdminWorksPage() {
  // Thin shell pins listing=portfolio into the shared admin catalog page.
  return (
    <AdminCatalogPage
      listing="portfolio"
      title="Portfolio works"
      lede="Edit details, photos, and visibility."
      addLabel="Add work"
      addHref="/admin/artworks/new?listing=portfolio"
    />
  )
}
