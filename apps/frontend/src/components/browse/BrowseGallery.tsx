'use client'

import ArtworkCard from '@/components/artwork/ArtworkCard'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import {
  catalogHref,
  filtersHaveActive,
} from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'

interface CatalogGalleryProps {
  mode: ArtworkListing
}

export default function BrowseGallery({ mode }: CatalogGalleryProps) {
  const detailPath = mode === 'shop' ? '/shop' : '/portfolio'
  // Hook owns URL → catalog → filtered page. This component only wires sidebar + grid UI.
  const {
    filters,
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
    pageSize,
    visibleArtworks,
    resultsTopRef,
  } = useCatalogBrowse({
    mode,
    errorMessage: "We couldn't load these pieces. Try again in a moment.",
  })

  return (
    <CatalogBrowseShell
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      loadingUI={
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
      }
      errorUI={
        <div className="browse-empty" role="alert">
          <p className="browse-empty__lede">{error}</p>
          <div className="browse-empty__actions">
            <button type="button" className="browse-empty__action" onClick={retry}>
              Try again
            </button>
            <Link href="/contact" className="browse-empty__action">
              Contact Sandra
            </Link>
          </div>
        </div>
      }
      sidebar={
        <BrowseFiltersSidebar
          mode={mode}
          filters={filters}
          resultCount={filtered.length}
          dateBounds={dateBounds}
          onChange={commitFilters}
          onClear={clearFilters}
        />
      }
    >
      {filters.queries.length > 0 ? (
        <p className="browse-results__query">
          Results for {filters.queries.map((query) => `"${query}"`).join(', ')}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="browse-empty">
          <p className="browse-empty__title">No matching pieces</p>
          <p className="browse-empty__lede">
            Clear a filter or request a commission.
          </p>
          <div className="browse-empty__actions">
            {filtersHaveActive(filters, mode) ? (
              <button type="button" className="browse-empty__action" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
            <Link href="/commission" className="browse-empty__action">
              Request a commission
            </Link>
            <Link href={catalogHref(mode)} className="browse-empty__action">
              View all {mode === 'shop' ? 'shop' : 'portfolio'} pieces
            </Link>
          </div>
        </div>
      ) : (
        <>
          <p className="browse-results__range">
            Showing {pageStart + 1} to {Math.min(pageStart + pageSize, filtered.length)} of{' '}
            {filtered.length}
          </p>

          <div className="browse-grid-wrap">
            <ul className="product-grid">
              {visibleArtworks.map((artwork) => (
                <li key={artwork.id}>
                  <ArtworkCard artwork={artwork} detailPath={detailPath} />
                </li>
              ))}
            </ul>

            {/* Page clicks call goToPage which updates ?page= in the URL. */}
            <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </div>
        </>
      )}
    </CatalogBrowseShell>
  )
}
