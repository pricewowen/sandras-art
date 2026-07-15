import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

export const metadata: Metadata = {
  title: 'Portfolio works',
}

export default function AdminWorksPage() {
  return (
    <AdminCatalogPage
      listing="portfolio"
      title="Portfolio works"
      lede="Open any work to update details, photos, or placement in your portfolio."
      addLabel="+ Add Work"
      addHref="/admin/artworks/new?listing=portfolio"
    />
  )
}
