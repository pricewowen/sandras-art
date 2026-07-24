import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

export const metadata: Metadata = {
  title: 'Shop',
}

// Shop catalog route. BrowseGallery loads getArtworks and maps to grid cards.
// Data hop: CatalogBrowsePage then useCatalogBrowse then getArtworks then mapped grid.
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
