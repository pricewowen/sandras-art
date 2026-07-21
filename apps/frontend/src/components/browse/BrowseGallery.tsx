'use client'

import ArtworkCard from '@/components/artwork/ArtworkCard'
import BrowseActiveFilterChips from '@/components/browse/BrowseActiveFilterChips'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import {
  catalogHref,
  filtersHaveActive,
} from '@/lib/browse/browseQuery'
import { filterArtworks } from '@/lib/browse/matchArtwork'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

type BrowseGalleryProps = {
  mode: ArtworkListing
}

export default function BrowseGallery({ mode }: BrowseGalleryProps) {
  const {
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
    pageSize,
    visibleArtworks,
    resultsTopRef,
  } = useCatalogBrowse({
    mode,
    errorMessage: "We couldn't load these pieces. Try again in a moment.",
  })

  const previewCount = useCallback(
    (draft: typeof filters) => filterArtworks(catalog, draft, mode).length,
    [catalog, mode],
  )

  return (
    <CatalogBrowseShell
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      loadingUI={<BrowseGalleryFallback />}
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
          previewCount={previewCount}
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

      <BrowseActiveFilterChips
        mode={mode}
        filters={filters}
        onChange={commitFilters}
        onClear={clearFilters}
      />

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
                  <ArtworkCard artwork={artwork} />
                </li>
              ))}
            </ul>

            <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
          </div>
        </>
      )}
    </CatalogBrowseShell>
  )
}
