import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

export const metadata: Metadata = {
  title: 'Portfolio',
  description:
      'Browse Sandra Armstrong\'s portfolio of handmade wood mosaic wall panels, tabletops, and custom installations from her Calgary studio.',
  openGraph: {
    title: 'Portfolio | Sandra Armstrong',
    description:
        'Handmade wood mosaic wall panels, tabletops, and custom installations by Sandra Armstrong.',
    images: [{ url: '/images/brand/logo-v2.png', alt: 'Sandra Armstrong' }],
  },
}

// Portfolio catalog route. Same BrowseGallery flow with mode portfolio.
// Data hop: CatalogBrowsePage then useCatalogBrowse then getArtworks then mapped grid.
export default function PortfolioPage() {
  return (
    <CatalogBrowsePage
      mode="portfolio"
      subheading="Studio archive"
      title="Portfolio"
      lede="Browse past commissions and completed studio work."
    />
  )
}
