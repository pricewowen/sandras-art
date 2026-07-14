'use client'

import AdminArtworkCard from '@/components/admin/AdminArtworkCard'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import CatalogPagination from '@/components/browse/CatalogPagination'
import ScrollReveal from '@/components/ui/ScrollReveal'
import {
  browseQueriesEqual,
  browseQueryStringFromFilters,
  emptyBrowseFilters,
  filtersFromBrowseSearchParams,
  filtersHaveActive,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'
import { collectCreatedDateBounds, filterArtworks } from '@/lib/browse/matchArtwork'
import { loadAdminCatalog } from '@/lib/search/catalog'
import type { Artwork, ArtworkListing } from '@/types/artwork'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const PAGE_SIZE = 9

function pageFromSearchParams(params: URLSearchParams): number {
  const raw = Number(params.get('page'))
  if (!Number.isFinite(raw) || raw < 1) return 1
  return Math.floor(raw)
}

function hrefWithPage(pathname: string, filters: BrowseFilters, mode: CatalogMode, page: number) {
  const filterQuery = browseQueryStringFromFilters(filters, mode)
  const params = new URLSearchParams(filterQuery.startsWith('?') ? filterQuery.slice(1) : filterQuery)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return `${pathname}${query ? `?${query}` : ''}`
}

type AdminCatalogGalleryProps = {
  listing: ArtworkListing
}

export default function AdminCatalogGallery({ listing }: AdminCatalogGalleryProps) {
  const mode: CatalogMode = listing === 'shop' ? 'shop' : 'portfolio'
  const label = listing === 'shop' ? 'listings' : 'works'
  const addLabel = listing === 'shop' ? 'Add Listing' : 'Add Work'
  const addHref = `/admin/artworks/new?listing=${listing}`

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
        const items = await loadAdminCatalog(listing)
        if (!cancelled) setCatalog(items)
      } catch {
        if (!cancelled) {
          setCatalog([])
          setError(`We couldn't load ${label} right now. Please try again.`)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [label, listing, retryCount])

  const filtered = useMemo(() => filterArtworks(catalog, filters, mode), [catalog, filters, mode])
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

    let cancelled = false
    const frame = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (cancelled) return
        const el = resultsTopRef.current
        if (!el) return

        const header = document.querySelector('.site-header')
        const headerHeight =
          header instanceof HTMLElement ? header.getBoundingClientRect().height : 0
        const top = window.scrollY + el.getBoundingClientRect().top - headerHeight - 16

        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' })
      })
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [loading, page, pageStart])

  return (
    <div className="admin-catalog">
      {loading ? (
        <div className="browse-layout">
          <div className="browse-sidebar" aria-hidden>
            <div className="skeleton h-64 w-full rounded-md" />
          </div>
          <ul className="product-grid browse-grid-wrap">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((key) => (
              <li key={key}>
                <div className="card-border overflow-hidden">
                  <div className="skeleton aspect-square" />
                  <div className="space-y-2 p-4">
                    <div className="skeleton h-5 w-2/3 rounded-md" />
                    <div className="skeleton h-4 w-1/3 rounded-md" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : error ? (
        <div className="browse-empty" role="alert">
          <p className="browse-empty__lede">{error}</p>
          <div className="browse-empty__actions">
            <button
              type="button"
              className="browse-empty__action"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try again
            </button>
          </div>
        </div>
      ) : (
        <div className="browse-layout">
          <BrowseFiltersSidebar
            mode={mode}
            variant="admin"
            filters={filters}
            resultCount={filtered.length}
            dateBounds={dateBounds}
            onChange={commitFilters}
            onClear={() => commitFilters(emptyBrowseFilters())}
          />

          <div className="browse-results" ref={resultsTopRef}>
            {filters.queries.length > 0 ? (
              <p className="browse-results__query">
                Results for {filters.queries.map((query) => `"${query}"`).join(', ')}
              </p>
            ) : null}

            {filtered.length === 0 ? (
              <div className="browse-empty">
                <p className="browse-empty__title">No {label} match these filters</p>
                <p className="browse-empty__lede">
                  Try clearing a filter, or {listing === 'shop' ? 'add a new listing' : 'add a new work'}.
                </p>
                <div className="browse-empty__actions">
                  {filtersHaveActive(filters, mode) ? (
                    <button
                      type="button"
                      className="browse-empty__action"
                      onClick={() => commitFilters(emptyBrowseFilters())}
                    >
                      Clear filters
                    </button>
                  ) : null}
                  <Link href={addHref} className="browse-empty__action">
                    {addLabel}
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <p className="browse-results__range">
                  Showing {pageStart + 1} to {Math.min(pageStart + PAGE_SIZE, filtered.length)} of{' '}
                  {filtered.length}
                </p>

                <div className="browse-grid-wrap">
                  <ul className="product-grid">
                    {visibleArtworks.map((artwork, index) => (
                      <li key={artwork.id}>
                        <ScrollReveal variant="fade-up" delay={Math.min(index % 3, 2) * 80} once>
                          <AdminArtworkCard artwork={artwork} listing={listing} />
                        </ScrollReveal>
                      </li>
                    ))}
                  </ul>

                  <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
