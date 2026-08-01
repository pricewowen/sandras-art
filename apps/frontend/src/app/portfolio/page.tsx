// Portfolio catalog route. Same BrowseGallery flow as shop with mode portfolio.
// URL filters and ?page= drive server pagination. No price or availability facets here.
// Data hop: parse searchParams, then loadBrowseSeed (one page + facets), then CatalogBrowsePage.
// initialSeed skips a duplicate client mount fetch for this exact searchKey.
// Client filter or page changes soft-write the URL with history.replaceState (no RSC remount).
// useCatalogBrowse then refetches one getArtworks page plus getArtworkFacets for the new query.
import type { Metadata } from 'next'

import CatalogBrowsePage from '@/components/browse/CatalogBrowsePage'
import { filtersFromBrowseSearchParams } from '@/lib/browse/browseQuery'
import { pageFromSearchParams } from '@/lib/browse/catalogPagination'
import { loadBrowseSeed } from '@/lib/search/catalog'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

export const metadata: Metadata = publicPageMetadata({
  title: 'Portfolio',
  description:
    "Browse Sandra Armstrong's portfolio of handmade wood mosaic wall panels, tabletops, and custom installations from her Calgary studio.",
  path: '/portfolio',
})

type PortfolioPageProps = {
  // Next passes the current catalog URL query as a Promise in the App Router.
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function PortfolioPage({ searchParams }: PortfolioPageProps) {
  const raw = await searchParams
  // Flatten Next's string | string[] values into URLSearchParams for browse parsers.
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      for (const entry of value) params.append(key, entry)
    } else if (value != null) {
      params.set(key, value)
    }
  }
  const searchKey = params.toString()
  // Portfolio URL filters omit shop-only keys like minPrice and status.
  const filters = filtersFromBrowseSearchParams(params, 'portfolio')
  // 1-based ?page= from the URL. Server returns only that slice.
  const page = pageFromSearchParams(params)
  const initialSeed = await loadBrowseSeed('portfolio', filters, page, searchKey)

  return (
    <CatalogBrowsePage
      mode="portfolio"
      subheading="Studio archive"
      title="Portfolio"
      lede="Browse past commissions and completed studio work."
      initialSeed={initialSeed}
    />
  )
}
