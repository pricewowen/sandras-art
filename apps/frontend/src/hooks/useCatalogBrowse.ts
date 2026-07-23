'use client'

// Catalog browse hook. Loads API data once then filters and paginates in the browser.
import {
  browseQueriesEqual,
  browseQueryStringFromFilters,
  emptyBrowseFilters,
  filtersFromBrowseSearchParams,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import {
  CATALOG_PAGE_SIZE as PAGE_SIZE,
  hrefWithPage,
  pageFromSearchParams,
} from '@/lib/browse/catalogPagination'
import { collectCreatedDateBounds, collectPriceBounds, filterArtworks } from '@/lib/browse/matchArtwork'
import { restoreCatalogScroll } from '@/lib/browse/catalogScrollRestore'
import { listedTime } from '@/lib/listedTime'
import { scheduleScrollResultsUnderHeader } from '@/lib/scrollResultsUnderHeader'
import { loadListingCatalog, ARTWORK_CATALOG_CHANGED_EVENT } from '@/lib/search/catalog'
import type { Artwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type UseCatalogBrowseOptions = {
  // Which listing mode to fetch from the API, for example public shop vs admin inventory.
  mode: ArtworkListing
  errorMessage: string
  /** Sort matched pieces by listedAt using filters.sort (admin catalogs). */
  applyListedSort?: boolean
  /** Bypass in-memory catalog cache (admin lists after cover/gallery edits). */
  forceRefresh?: boolean
}

export function useCatalogBrowse({
  mode,
  errorMessage,
  applyListedSort = false,
  forceRefresh = false,
}: UseCatalogBrowseOptions) {
  const router = useRouter()
  const pathname = usePathname()
  // URL search params are the source of truth for filters and page number.
  const searchParams = useSearchParams()
  const searchKey = searchParams.toString()
  // Anchor for scrolling results into view after page changes.
  const resultsTopRef = useRef<HTMLDivElement>(null)
  const shouldScrollToResultsRef = useRef(false)

  // Stable URLSearchParams object derived from the current query string.
  const searchParamsObj = useMemo(() => new URLSearchParams(searchKey), [searchKey])
  // Parse q, price, dates, and sort from the URL into BrowseFilters for this mode.
  const filters = useMemo(
    () => filtersFromBrowseSearchParams(searchParamsObj, mode),
    [searchParamsObj, mode],
  )
  const requestedPage = useMemo(() => pageFromSearchParams(searchParamsObj), [searchParamsObj])

  // Full catalog snapshot returned from the API before client-side filtering.
  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Bump retryCount to re-run the load effect after a failed fetch.
  const [retryCount, setRetryCount] = useState(0)

  // Write filter changes back to the URL without a full navigation reload.
  const commitFilters = useCallback(
    (next: BrowseFilters) => {
      const nextQuery = browseQueryStringFromFilters(next, mode)
      const currentParams = new URLSearchParams(searchKey)
      currentParams.delete('page')
      const currentQuery = currentParams.toString() ? `?${currentParams.toString()}` : ''
      // Skip replace when filters unchanged except to reset page back to one.
      if (browseQueriesEqual(nextQuery, currentQuery, mode)) {
        if (requestedPage > 1) {
          router.replace(`${pathname}${nextQuery}`, { scroll: false })
        }
        return
      }
      router.replace(`${pathname}${nextQuery}`, { scroll: false })
    },
    [mode, pathname, requestedPage, router, searchKey],
  )

  // Pagination updates only the page param then scrolls results after paint.
  const goToPage = useCallback(
    (page: number) => {
      const nextHref = hrefWithPage(pathname, filters, mode, page)
      const currentHref = `${pathname}${searchKey ? `?${searchKey}` : ''}`
      if (nextHref === currentHref) return
      shouldScrollToResultsRef.current = true
      router.replace(nextHref, { scroll: false })
    },
    [filters, mode, pathname, router, searchKey],
  )

  // Fetch catalog from API. Filter and paginate happen in memos below, not here.
  useEffect(() => {
    let cancelled = false
    // Ignore stale responses when mode or retry changes mid-flight.
    let requestId = 0

    async function load(force = forceRefresh) {
      const myId = ++requestId
      setLoading(true)
      setError(null)

      try {
        // One API call loads the full listing set for this mode.
        const result = await loadListingCatalog(mode, {
          force,
        })
        if (cancelled || myId !== requestId) return
        // Store raw items. filtered memo applies URL filters next.
        setCatalog(result.items)
        setError(result.unavailable ? errorMessage : null)
      } catch {
        // Soft fail keeps the page usable with an empty list and error banner.
        if (cancelled || myId !== requestId) return
        setCatalog([])
        setError(errorMessage)
      } finally {
        if (!cancelled && myId === requestId) setLoading(false)
      }
    }

    void load()

    // Admin edits dispatch this so lists pick up cover or gallery changes.
    function onCatalogChanged() {
      void load(true)
    }

    window.addEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)

    return () => {
      cancelled = true
      window.removeEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
    }
  }, [mode, errorMessage, forceRefresh, retryCount])

  // Pipeline step two. catalog plus URL filters become the matched artwork list.
  const filtered = useMemo(() => {
    const matched = filterArtworks(catalog, filters, mode)
    if (!applyListedSort) return matched
    // Price sort is handled inside filterArtworks. Skip listedAt sort in that case.
    if (filters.sort === 'price-asc' || filters.sort === 'price-desc') return matched
    const newestFirst = filters.sort !== 'oldest'
    return [...matched].sort((a, b) => {
      const delta = listedTime(a.listedAt) - listedTime(b.listedAt)
      return newestFirst ? -delta : delta
    })
  }, [applyListedSort, catalog, filters, mode])

  // Slider min and max come from the full catalog, not the filtered subset.
  const dateBounds = useMemo(() => collectCreatedDateBounds(catalog), [catalog])
  const priceBounds = useMemo(() => collectPriceBounds(catalog), [catalog])
  // Pipeline step three. Slice filtered list into fixed-size pages for the grid.
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageStart = (page - 1) * PAGE_SIZE
  const visibleArtworks = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  useEffect(() => {
    // When filters shrink results, clamp an out-of-range page param in the URL.
    if (loading) return
    if (requestedPage === page) return
    router.replace(hrefWithPage(pathname, filters, mode, page), { scroll: false })
  }, [filtered.length, filters, loading, mode, page, pathname, requestedPage, router])

  useEffect(() => {
    // Restore scroll position when returning to the same catalog URL.
    if (loading) return
    restoreCatalogScroll(pathname, searchKey)
  }, [loading, pathname, searchKey])

  useEffect(() => {
    // After goToPage, scroll the results block below the site header.
    if (!shouldScrollToResultsRef.current || loading) return
    shouldScrollToResultsRef.current = false
    return scheduleScrollResultsUnderHeader(resultsTopRef.current)
  }, [loading, page, pageStart])

  const retry = useCallback(() => {
    setRetryCount((count) => count + 1)
  }, [])

  const clearFilters = useCallback(() => {
    commitFilters(emptyBrowseFilters())
  }, [commitFilters])

  // Expose raw catalog, filtered totals, current page slice, and URL helpers to UI.
  return {
    filters,
    catalog,
    loading,
    error,
    retry,
    commitFilters,
    clearFilters,
    goToPage,
    filtered,
    dateBounds,
    priceBounds,
    totalPages,
    page,
    pageStart,
    pageSize: PAGE_SIZE,
    visibleArtworks,
    resultsTopRef,
    pathname,
    searchKey,
  }
}
