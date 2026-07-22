'use client'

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
  const searchParams = useSearchParams()
  const searchKey = searchParams.toString()
  const resultsTopRef = useRef<HTMLDivElement>(null)
  const shouldScrollToResultsRef = useRef(false)

  const searchParamsObj = useMemo(() => new URLSearchParams(searchKey), [searchKey])
  const filters = useMemo(
    () => filtersFromBrowseSearchParams(searchParamsObj, mode),
    [searchParamsObj, mode],
  )
  const requestedPage = useMemo(() => pageFromSearchParams(searchParamsObj), [searchParamsObj])

  const [catalog, setCatalog] = useState<Artwork[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  const commitFilters = useCallback(
    (next: BrowseFilters) => {
      const nextQuery = browseQueryStringFromFilters(next, mode)
      const currentParams = new URLSearchParams(searchKey)
      currentParams.delete('page')
      const currentQuery = currentParams.toString() ? `?${currentParams.toString()}` : ''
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

  // Pagination only changes the page param then scrolls the results into view after paint.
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

  useEffect(() => {
    let cancelled = false
    let requestId = 0

    async function load(force = forceRefresh) {
      const myId = ++requestId
      setLoading(true)
      setError(null)

      try {
        // Pull the full listing catalog once then filter in the browser so URL changes stay instant.
        const result = await loadListingCatalog(mode, {
          force,
        })
        if (cancelled || myId !== requestId) return
        setCatalog(result.items)
        setError(result.unavailable ? errorMessage : null)
      } catch {
        // Catalog load is soft-fail and should not reject; keep a safety net.
        if (cancelled || myId !== requestId) return
        setCatalog([])
        setError(errorMessage)
      } finally {
        if (!cancelled && myId === requestId) setLoading(false)
      }
    }

    void load()

    function onCatalogChanged() {
      void load(true)
    }

    window.addEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)

    return () => {
      cancelled = true
      window.removeEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
    }
  }, [mode, errorMessage, forceRefresh, retryCount])

  // Catalog state + URL filters → matched list (optional listedAt sort for admin).
  const filtered = useMemo(() => {
    const matched = filterArtworks(catalog, filters, mode)
    if (!applyListedSort) return matched
    if (filters.sort === 'price-asc' || filters.sort === 'price-desc') return matched
    const newestFirst = filters.sort !== 'oldest'
    return [...matched].sort((a, b) => {
      const delta = listedTime(a.listedAt) - listedTime(b.listedAt)
      return newestFirst ? -delta : delta
    })
  }, [applyListedSort, catalog, filters, mode])

  const dateBounds = useMemo(() => collectCreatedDateBounds(catalog), [catalog])
  const priceBounds = useMemo(() => collectPriceBounds(catalog), [catalog])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageStart = (page - 1) * PAGE_SIZE
  const visibleArtworks = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  useEffect(() => {
    // Clamp an out-of-range page= in the URL after filters shrink the result set.
    if (loading) return
    if (requestedPage === page) return
    router.replace(hrefWithPage(pathname, filters, mode, page), { scroll: false })
  }, [filtered.length, filters, loading, mode, page, pathname, requestedPage, router])

  useEffect(() => {
    if (loading) return
    restoreCatalogScroll(pathname, searchKey)
  }, [loading, pathname, searchKey])

  useEffect(() => {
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
