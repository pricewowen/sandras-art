// Shop catalog route for available and sold studio listings.
// URL filters and ?page= are the source of truth for which server page loads.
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
  title: 'Shop',
  description:
    'Browse original wood mosaic wall panels and furniture pieces available to buy from Sandra Armstrong in Calgary.',
  path: '/shop',
})

type ShopPageProps = {
  // Next passes the current catalog URL query as a Promise in the App Router.
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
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
  // Stable key so the client seed matches this exact query string.
  const searchKey = params.toString()
  // Mode-aware URL filters (q, category, price, status, sort, dims) for artwork-service.
  const filters = filtersFromBrowseSearchParams(params, 'shop')
  // 1-based ?page= from the URL. Becomes Spring page index inside loadBrowseSeed.
  const page = pageFromSearchParams(params)
  // Parallel getArtworks (this page only) + getArtworkFacets through the gateway.
  const initialSeed = await loadBrowseSeed('shop', filters, page, searchKey)

  return (
    <CatalogBrowsePage
      mode="shop"
      subheading="Studio shop"
      title="Shop"
      lede="Original wood mosaics available to buy."
      initialSeed={initialSeed}
    />
  )
}
