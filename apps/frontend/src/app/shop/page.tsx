import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

// SEO for the public shop catalog. Detail and purchase routes own their own titles.
export const metadata: Metadata = {
  title: 'Shop',
  description:
    'Browse original wood mosaic wall panels and furniture pieces available to buy from Sandra Armstrong in Calgary.',
  openGraph: {
    title: 'Shop | Sandra Armstrong',
    description:
      'Original wood mosaics available to buy. Calgary pickup or drop-off only.',
    images: [{ url: '/images/brand/logo-v2.png', alt: 'Sandra Armstrong' }],
  },
}

/**
 * Shop catalog route.
 * Data hop: CatalogBrowsePage then useCatalogBrowse then getArtworks then mapArtworksToUi then grid cards.
 * Soft-fail empty states live in the browse hook when artwork-service is down.
 */
export default function ShopPage() {
  return (
    <CatalogBrowsePage
      mode="shop"
      subheading="Studio shop"
      title="Shop"
      lede="Original wood mosaics available to buy."
    />
  )
}
