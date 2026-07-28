import type { Metadata } from 'next'
import AdminCatalogPage from '@/components/admin/AdminCatalogPage'

// Document title for the portfolio works catalog desk route.
// Root admin JWT gate already ran in /admin/layout.tsx.
// Data hop: AdminCatalogPage then AdminCatalogGallery then getArtworks listing=portfolio.
export const metadata: Metadata = {
  title: 'Portfolio works',
}

export default function AdminWorksPage() {
  // Thin shell pins listing=portfolio into shared AdminCatalogPage.
  // Catalog page loads portfolio artworks then edit links go to /admin/artworks/[id]/edit.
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
