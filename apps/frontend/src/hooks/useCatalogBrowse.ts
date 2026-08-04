'use client'

// Catalog browse hook for shop, portfolio, and admin listing grids.
// URL search params are the source of truth for filters and page.
// Filter/page changes soft-update the URL (history API) then load one gateway page + facets.
// This does not hold or filter a full client-side catalog array.
import {
  browseQueriesEqual,
  browseQueryStringFromFilters,
  emptyBrowseFilters,
  filtersFromBrowseSearchParams,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import {
  steppedPriceBounds,
  type ArtworkFacets,
} from '@/lib/browse/browseApiParams'
import {
  CATALOG_PAGE_SIZE as PAGE_SIZE,
  hrefWithPage,
  pageFromSearchParams,
} from '@/lib/browse/catalogPagination'
import { restoreCatalogScroll } from '@/lib/browse/catalogScrollRestore'
import { scheduleScrollResultsUnderHeader } from '@/lib/ui'
import {
  ARTWORK_CATALOG_CHANGED_EVENT,
  loadBrowseFacets,
  loadBrowsePage,
  peekBrowseSeedCache,
  prefetchBrowseNextPage,
  putBrowseSeedCache,
  type BrowseSeedLoad,
} from '@/lib/search/catalog'
import { getArtworkFacets } from '@/lib/api'
import type { UiArtwork } from '@/types/artwork'
import type { ArtworkListing } from '@/types'
import { usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

/**
 * Updates the catalog URL without an App Router navigation, since router.replace would remount
 * the RSC page. Uses the native History API with null state so the router can sync without a server round trip.
 */
function softReplaceCatalogUrl(href: string) {
  // History API only exists in the browser. RSC callers never reach here.
  if (typeof window === 'undefined') return
  const current = `${window.location.pathname}${window.location.search}`
  // No-op when the href already matches, so we do not spam History entries.
  if (current === href) return
  window.history.replaceState(null, '', href)
}

// Pull the query string after ? so local searchKey stays in sync with soft URL writes.
function searchKeyFromHref(href: string) {
  const q = href.indexOf('?')
  return q >= 0 ? href.slice(q + 1) : ''
}

export type UseCatalogBrowseOptions = {
  // shop vs portfolio vs admin listing. Changes which gateway query params go out.
  mode: ArtworkListing
  // Shown when the page or facets soft-fail. Callers pick shop vs portfolio copy.
  errorMessage: string
  /** Force refetch on mount (admin lists after cover edits). */
  forceRefresh?: boolean
  /**
   * RSC-seeded first page + facets for public shop/portfolio.
   * When searchKey matches the current URL, the mount fetch is skipped.
   */
  initialSeed?: BrowseSeedLoad
}

// Chip counts for the filter sidebar. Keys are facet values, values are match totals.
export type BrowseFacetCounts = {
  categories: Record<string, number>
  mediums: Record<string, number>
  styles: Record<string, number>
  statuses: Record<string, number>
}

// Copy facet maps from the API shape into plain records the sidebar can read.
function facetCountsFromApi(facets: ArtworkFacets | null): BrowseFacetCounts {
  if (!facets) {
    return { categories: {}, mediums: {}, styles: {}, statuses: {} }
  }
  return {
    categories: { ...facets.categoryCounts },
    mediums: { ...facets.mediumCounts },
    styles: { ...facets.styleCounts },
    statuses: { ...facets.statusCounts },
  }
}

// True when the RSC seed was built for this exact URL, so we can skip a duplicate client fetch.
function seedMatchesUrl(seed: BrowseSeedLoad | undefined, searchKey: string): boolean {
  if (!seed) return false
  return seed.searchKey === searchKey
}

export function useCatalogBrowse({
  mode,
  errorMessage,
  forceRefresh = false,
  initialSeed,
}: UseCatalogBrowseOptions) {
  const pathname = usePathname()
  // Next's search params. Soft history updates may lag, so local searchKey is the browse source of truth.
  const routerSearchParams = useSearchParams()
  const routerSearchKey = routerSearchParams.toString()
  const [searchKey, setSearchKey] = useState(routerSearchKey)
  // Anchor for scroll-into-view after pagination so results sit under the sticky header.
  const resultsTopRef = useRef<HTMLDivElement>(null)
  // Set true by goToPage. Cleared after the next non-loading paint scrolls to results.
  const shouldScrollToResultsRef = useRef(false)

  // Rebuild URLSearchParams from the string key so memoized filter parsers stay pure.
  const searchParamsObj = useMemo(() => new URLSearchParams(searchKey), [searchKey])
  // Parse mode-aware filters from the URL. Becomes the body of getArtworks / getArtworkFacets.
  const filters = useMemo(
    () => filtersFromBrowseSearchParams(searchParamsObj, mode),
    [searchParamsObj, mode],
  )
  // 1-based page from ?page=. Clamped later against totalPages from the server.
  const requestedPage = useMemo(() => pageFromSearchParams(searchParamsObj), [searchParamsObj])

  const seeded = seedMatchesUrl(initialSeed, searchKey)
  // Current server page of UiArtwork rows only. Not the full catalog.
  const [visibleArtworks, setVisibleArtworks] = useState<UiArtwork[]>(() =>
    seeded ? (initialSeed?.page.items ?? []) : [],
  )
  // Server totalMatches for the active URL filters. Powers "N works" and pagination math.
  const [totalItems, setTotalItems] = useState(() =>
    seeded ? (initialSeed?.page.totalItems ?? 0) : 0,
  )
  // Raw page count from the API. Normalized to at least 1 for the pager UI.
  const [totalPagesRaw, setTotalPagesRaw] = useState(() =>
    seeded ? (initialSeed?.page.totalPages ?? 0) : 0,
  )
  // Price, date, and chip counts for the current filter set (server facets, not client tally).
  const [facets, setFacets] = useState<ArtworkFacets | null>(() =>
    seeded ? (initialSeed?.facets ?? null) : null,
  )
  // True until the first page+facets load finishes, unless RSC already seeded this URL.
  const [loading, setLoading] = useState(() => !seeded)
  // Soft-fail message when seed or fetch marks the catalog unavailable.
  const [error, setError] = useState<string | null>(() =>
    seeded && initialSeed?.unavailable ? errorMessage : null,
  )
  // Bumped by retry() so the load effect runs again without changing the URL.
  const [retryCount, setRetryCount] = useState(0)
  // Skip the first client fetch when RSC seed already matches this URL.
  const skipFetchForKeyRef = useRef<string | null>(seeded ? searchKey : null)
  // After the first settle, filter/page loads keep the sidebar mounted (no full-layout skeleton).
  const [hasSettled, setHasSettled] = useState(seeded)

  // Soft URL write plus local searchKey. Do not wait on useSearchParams. It can lag after replaceState.
  const applyCatalogUrl = useCallback((href: string) => {
    softReplaceCatalogUrl(href)
    setSearchKey(searchKeyFromHref(href))
  }, [])

  // Real Next navigations (Links, back into the page): prefer the live window URL over a stale router snapshot.
  useEffect(() => {
    if (typeof window === 'undefined') return
    const live = window.location.search.startsWith('?')
      ? window.location.search.slice(1)
      : window.location.search
    setSearchKey((current) => (current === live ? current : live))
  }, [routerSearchKey, pathname])

  // Write filters into the URL. Page resets to 1. The load effect then hits the gateway.
  const commitFilters = useCallback(
    (next: BrowseFilters) => {
      const nextQuery = browseQueryStringFromFilters(next, mode)
      // Compare without page so filter-only equality still clears a stale ?page=2.
      const currentParams = new URLSearchParams(searchKey)
      currentParams.delete('page')
      const currentQuery = currentParams.toString() ? `?${currentParams.toString()}` : ''
      if (browseQueriesEqual(nextQuery, currentQuery, mode)) {
        // Same filters, but URL still has page > 1. Drop back to page 1 without a noop.
        if (requestedPage > 1) {
          applyCatalogUrl(`${pathname}${nextQuery}`)
        }
        return
      }
      // Soft replace. Shareable URL updates, then the client load effect refetches page and facets only.
      applyCatalogUrl(`${pathname}${nextQuery}`)
    },
    [applyCatalogUrl, mode, pathname, requestedPage, searchKey],
  )

  // Pagination only. Keeps current filters and asks the server for that page slice.
  const goToPage = useCallback(
    (page: number) => {
      const nextHref = hrefWithPage(pathname, filters, mode, page)
      const currentHref = `${pathname}${searchKey ? `?${searchKey}` : ''}`
      if (nextHref === currentHref) return
      // Mark so the post-load effect scrolls results under the header, not the window top.
      shouldScrollToResultsRef.current = true
      applyCatalogUrl(nextHref)
    },
    [applyCatalogUrl, filters, mode, pathname, searchKey],
  )

  // Loads the current page and facets whenever filters, page, mode, or retryCount change.
  // Also reruns on ARTWORK_CATALOG_CHANGED_EVENT so open admin tabs pick up CMS edits.
  useEffect(() => {
    // Guards against writing state after this effect's cleanup has already run.
    let cancelled = false
    // Ignore stale responses when searchKey changes mid-flight.
    let requestId = 0

    async function load() {
      // One-shot skip when initialSeed already filled state for this exact URL.
      if (skipFetchForKeyRef.current === searchKey && !forceRefresh && retryCount === 0) {
        skipFetchForKeyRef.current = null
        return
      }
      skipFetchForKeyRef.current = null

      const myId = ++requestId
      setLoading(true)
      setError(null)

      try {
        // TTL cache hit returns page and facets together without a gateway wait.
        const cached = peekBrowseSeedCache(mode, searchKey)
        if (cached) {
          if (cancelled || myId !== requestId) return
          setVisibleArtworks(cached.page.items)
          setTotalItems(cached.page.totalItems)
          setTotalPagesRaw(cached.page.totalPages)
          setFacets(cached.facets)
          setError(cached.unavailable ? errorMessage : null)
          setLoading(false)
          setHasSettled(true)
          if (!cached.unavailable) {
            // Same idle warm-up as the network-fetch path below, kept in sync on cache hits too.
            prefetchBrowseNextPage(
              mode,
              filters,
              requestedPage,
              Math.max(1, cached.page.totalPages),
              searchKey,
              cached.facets,
            )
          }
          return
        }

        // Page and facets run in parallel. Grid clears loading when the page settles.
        // Facets may arrive later and only refresh sidebar counts.
        const pagePromise = loadBrowsePage(mode, filters, requestedPage)
        const facetsPromise = loadBrowseFacets(mode, filters)

        const page = await pagePromise
        if (cancelled || myId !== requestId) return
        // Replace the visible slice only. Older pages are not kept in memory.
        setVisibleArtworks(page.items)
        setTotalItems(page.totalItems)
        setTotalPagesRaw(page.totalPages)
        setError(page.unavailable ? errorMessage : null)
        // Cards stay full opacity. Toolbar Loading copy drops once the page is ready.
        setLoading(false)
        setHasSettled(true)

        const facets = await facetsPromise
        if (cancelled || myId !== requestId) return
        setFacets(facets)

        if (!page.unavailable) {
          const seed: BrowseSeedLoad = {
            page,
            facets,
            unavailable: false,
            searchKey,
          }
          putBrowseSeedCache(mode, seed)
          // Warm page+1 into the seed cache during idle time (no UI).
          prefetchBrowseNextPage(
            mode,
            filters,
            requestedPage,
            Math.max(1, page.totalPages),
            searchKey,
            facets,
          )
        }
      } catch {
        // Hard fail: clear the grid so we never show a previous URL's rows under a new filter set.
        if (cancelled || myId !== requestId) return
        setVisibleArtworks([])
        setTotalItems(0)
        setTotalPagesRaw(0)
        setFacets(null)
        setError(errorMessage)
        setLoading(false)
        setHasSettled(true)
      }
    }

    void load()

    // Admin CMS mutations dispatch this so open browse tabs refetch without a hard reload.
    function onCatalogChanged() {
      skipFetchForKeyRef.current = null
      void load()
    }

    window.addEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)

    return () => {
      cancelled = true
      window.removeEventListener(ARTWORK_CATALOG_CHANGED_EVENT, onCatalogChanged)
    }
  }, [mode, errorMessage, forceRefresh, retryCount, searchKey, filters, requestedPage])

  // Year slider bounds from server facets for the current listing mode.
  const dateBounds = useMemo(
    () => ({ min: facets?.dateMin, max: facets?.dateMax }),
    [facets],
  )
  // Price slider snaps to stepped ticks derived from facet min/max CAD.
  const priceBounds = useMemo(
    () => steppedPriceBounds(facets?.priceMin, facets?.priceMax),
    [facets],
  )
  const facetCounts = useMemo(() => facetCountsFromApi(facets), [facets])

  // Never expose 0 pages to the pager when the API returns an empty totalPages.
  const totalPages = Math.max(1, totalPagesRaw || 1)
  // Clamp a deep-linked ?page= that sits past the last server page.
  const page = Math.min(requestedPage, totalPages)
  // 0-based index of the first item on this page for "Showing X-Y" labels.
  const pageStart = totalItems === 0 ? 0 : (page - 1) * PAGE_SIZE

  useEffect(() => {
    // After load, if URL page was past the end, rewrite to the last valid page.
    if (loading) return
    if (totalItems === 0) return
    if (requestedPage === page) return
    applyCatalogUrl(hrefWithPage(pathname, filters, mode, page))
  }, [applyCatalogUrl, totalItems, filters, loading, mode, page, pathname, requestedPage])

  useEffect(() => {
    // Restore scroll after back/forward when the catalog session stored a position.
    if (loading) return
    restoreCatalogScroll(pathname, searchKey)
  }, [loading, pathname, searchKey])

  useEffect(() => {
    // Pagination-driven scroll only. Filter commits leave the viewport alone.
    if (!shouldScrollToResultsRef.current || loading) return
    shouldScrollToResultsRef.current = false
    return scheduleScrollResultsUnderHeader(resultsTopRef.current)
  }, [loading, page, pageStart])

  // Clears the skip ref and bumps retryCount so load() runs again for the same URL.
  const retry = useCallback(() => {
    skipFetchForKeyRef.current = null
    setRetryCount((count) => count + 1)
  }, [])

  // Reset URL filters to defaults for this mode. Goes through commitFilters.
  const clearFilters = useCallback(() => {
    commitFilters(emptyBrowseFilters())
  }, [commitFilters])

  /** Mobile sheet: match count for draft filters via facets totalMatches. */
  const loadPreviewCount = useCallback(
    async (draft: BrowseFilters) => {
      // Draft only. Does not rewrite the URL or the visible page until the user applies.
      const next = await getArtworkFacets(mode, draft)
      return next?.totalMatches ?? 0
    },
    [mode],
  )

  /** Draft facet chip counts (debounced by the sidebar). */
  const loadDraftFacetCounts = useCallback(
    async (draft: BrowseFilters): Promise<BrowseFacetCounts> => {
      // Same gateway facets endpoint, but for in-sheet draft filters before Apply.
      const next = await loadBrowseFacets(mode, draft)
      return facetCountsFromApi(next)
    },
    [mode],
  )

  return {
    filters,
    loading,
    /** False until the first page+facets attempt finishes (or RSC seeded). */
    hasSettled,
    error,
    retry,
    commitFilters,
    clearFilters,
    goToPage,
    /** Match total for the current URL (not a client-filtered array). */
    filteredCount: totalItems,
    dateBounds,
    priceBounds,
    facetCounts,
    loadPreviewCount,
    loadDraftFacetCounts,
    totalPages,
    page,
    pageStart,
    pageSize: PAGE_SIZE,
    // Only the current server page of artworks for the grid.
    visibleArtworks,
    resultsTopRef,
    pathname,
    searchKey,
  }
}
