'use client'

import {
  browseQueriesEqual,
  browseQueryStringFromFilters,
  emptyBrowseFilters,
  filtersFromBrowseSearchParams,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'
import {
  CATALOG_PAGE_SIZE as PAGE_SIZE,
  hrefWithPage,
  pageFromSearchParams,
} from '@/lib/browse/catalogPagination'
import { collectCreatedDateBounds, filterArtworks } from '@/lib/browse/matchArtwork'
import { listedTime } from '@/lib/listedTime'
import { scheduleScrollResultsUnderHeader } from '@/lib/scrollResultsUnderHeader'
import { loadListingCatalog } from '@/lib/search/catalog'
import type { Artwork } from '@/types/artwork'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export type UseCatalogBrowseOptions = {
  mode: CatalogMode
  /** Defaults to `mode`. Admin passes explicit listing when they differ in future. */
  listing?: 'portfolio' | 'shop'
  errorMessage: string
  /** Sort matched pieces by listedAt using filters.sort (admin catalogs). */
  applyListedSort?: boolean
  /** Bypass in-memory catalog cache (admin lists after cover/gallery edits). */
  forceRefresh?: boolean
}

export function useCatalogBrowse({
  mode,
  listing,
  errorMessage,
  applyListedSort = false,
  forceRefresh = false,
}: UseCatalogBrowseOptions) {
  const catalogListing = listing ?? mode
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const searchKey = searchParams.toString()
  const resultsTopRef = useRef<HTMLDivElement>(null)
  const shouldScrollToResultsRef = useRef(false)

  const filters = useMemo(
    () => filtersFromBrowseSearchParams(new URLSearchParams(searchKey), mode),
    [searchKey, mode],
  )
  const requestedPage = useMemo(
    () => pageFromSearchParams(new URLSearchParams(searchKey)),
    [searchKey],
  )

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

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const items = await loadListingCatalog(catalogListing, {
          force: forceRefresh,
        })
        if (!cancelled) setCatalog(items)
      } catch {
        if (!cancelled) {
          setCatalog([])
          setError(errorMessage)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [catalogListing, errorMessage, forceRefresh, retryCount])

  const filtered = useMemo(() => {
    const matched = filterArtworks(catalog, filters, mode)
    if (!applyListedSort) return matched
    const newestFirst = filters.sort !== 'oldest'
    return [...matched].sort((a, b) => {
      const delta = listedTime(a.listedAt) - listedTime(b.listedAt)
      return newestFirst ? -delta : delta
    })
  }, [applyListedSort, catalog, filters, mode])

  const dateBounds = useMemo(() => collectCreatedDateBounds(catalog), [catalog])
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Math.min(requestedPage, totalPages)
  const pageStart = (page - 1) * PAGE_SIZE
  const visibleArtworks = filtered.slice(pageStart, pageStart + PAGE_SIZE)

  useEffect(() => {
    if (loading || filtered.length === 0) return
    if (requestedPage === page) return
    router.replace(hrefWithPage(pathname, filters, mode, page), { scroll: false })
  }, [filtered.length, filters, loading, mode, page, pathname, requestedPage, router])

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
    totalPages,
    page,
    pageStart,
    pageSize: PAGE_SIZE,
    visibleArtworks,
    resultsTopRef,
  }
}
