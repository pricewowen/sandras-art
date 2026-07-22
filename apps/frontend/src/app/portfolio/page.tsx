import type { Metadata } from 'next'
import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'

export const metadata: Metadata = {
  title: 'Portfolio',
}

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
