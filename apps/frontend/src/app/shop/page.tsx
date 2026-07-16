import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

export const metadata: Metadata = {
  title: 'Shop',
}

export default function ShopPage() {
  // Thin route shell: mode="shop" picks shop filters and catalog load.
  return (
    <CatalogBrowsePage
      mode="shop"
      subheading="Studio shop"
      title="Shop"
      lede="Available originals and sold work from the studio."
    />
  )
}
