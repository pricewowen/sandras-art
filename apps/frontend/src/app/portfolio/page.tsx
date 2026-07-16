import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

export const metadata: Metadata = {
  title: 'Portfolio',
}

export default function PortfolioPage() {
  // Thin route shell: mode="portfolio" picks date filters and archive catalog.
  return (
    <CatalogBrowsePage
      mode="portfolio"
      subheading="Studio archive"
      title="Portfolio"
      lede="Finished commissions and past studio work."
    />
  )
}
