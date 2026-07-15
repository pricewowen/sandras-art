'use client'

import AdminArtworkRow from '@/components/admin/AdminArtworkRow'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import CatalogPagination from '@/components/browse/CatalogPagination'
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

const PAGE_SIZE = 15

function listedTime(value?: string): number {
  if (!value) return 0
  const date = new Date(value.includes('T') ? value : `${value}T12:00:00`)
  return Number.isFinite(date.getTime()) ? date.getTime() : 0
}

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
  const isShop = listing === 'shop'
  const nounPlural = isShop ? 'listings' : 'works'
  const addLabel = isShop ? 'Add Listing' : 'Add Work'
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
          setError(`We couldn't load ${nounPlural} right now. Please try again.`)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [listing, nounPlural, retryCount])

  const filtered = useMemo(() => {
    const matched = filterArtworks(catalog, filters, mode)
    const newestFirst = filters.sort !== 'oldest'
    return [...matched].sort((a, b) => {
      const delta = listedTime(a.listedAt) - listedTime(b.listedAt)
      return newestFirst ? -delta : delta
    })
  }, [catalog, filters, mode])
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

  if (loading) {
    return (
      <div className="browse-layout admin-catalog">
        <div className="browse-sidebar" aria-hidden>
          <div className="skeleton h-64 w-full rounded-md" />
        </div>
        <div className="browse-results">
          <ul className="admin-portfolio-list" aria-hidden>
            {[1, 2, 3, 4, 5].map((key) => (
              <li key={key} className="admin-portfolio-row admin-portfolio-row--skel">
                <div className="skeleton admin-portfolio-row__thumb" />
                <div className="admin-portfolio-row__meta">
                  <div>
                    <div className="skeleton admin-dash-skel admin-dash-skel--line" />
                    <div className="skeleton admin-dash-skel admin-dash-skel--line-sm" />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="admin-error-block" role="alert">
        <p className="admin-notice">{error}</p>
        <button
          type="button"
          className="browse-empty__action"
          onClick={() => setRetryCount((count) => count + 1)}
        >
          Try again
        </button>
      </div>
    )
  }

  return (
    <div className="browse-layout admin-catalog">
      <BrowseFiltersSidebar
        mode={mode}
        filters={filters}
        resultCount={filtered.length}
        dateBounds={dateBounds}
        onChange={commitFilters}
        onClear={() => commitFilters(emptyBrowseFilters())}
        variant="admin"
      />

      <div className="browse-results" ref={resultsTopRef}>
        {filtered.length === 0 ? (
          <div className="admin-dash-empty">
            <p className="admin-dash-empty__text">No {nounPlural} match these filters.</p>
            {filtersHaveActive(filters, mode) ? (
              <button
                type="button"
                className="browse-empty__action"
                onClick={() => commitFilters(emptyBrowseFilters())}
              >
                Clear filters
              </button>
            ) : (
              <Link href={addHref} className="browse-empty__action">
                {addLabel}
              </Link>
            )}
          </div>
        ) : (
          <>
            <p className="admin-catalog__range">
              Showing {pageStart + 1} to {Math.min(pageStart + PAGE_SIZE, filtered.length)} of{' '}
              {filtered.length}
            </p>

            <ul className="admin-portfolio-list">
              {visibleArtworks.map((artwork) => (
                <li key={artwork.id}>
                  <AdminArtworkRow artwork={artwork} listing={listing} />
                </li>
              ))}
            </ul>

            <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </>
        )}
      </div>
    </div>
  )
}
