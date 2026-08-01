import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

// Document title for the portfolio works catalog desk route.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN.
// Data hop: AdminCatalogPage then AdminCatalogGallery then getArtworks listing=portfolio via BFF.
export const metadata: Metadata = {
  title: 'Portfolio works',
}

export default function AdminWorksPage() {
  // Thin shell pins listing=portfolio into shared AdminCatalogPage.
  // Catalog page loads portfolio artworks through /api/v1 then edit links go to /admin/artworks/[id]/edit.
  // Public list GETs soft-fail empty. Multipart create and update still need the admin JWT cookie.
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
