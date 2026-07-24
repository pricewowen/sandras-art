'use client'

// Main shop and portfolio grid.
// Data hop: useCatalogBrowse then getArtworks then mapArtworksToUi then filter then page.
import ArtworkCard from '@/components/artwork/ArtworkCard'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import BrowseResultsSearch from '@/components/browse/BrowseResultsSearch'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import {
  catalogHref,
  filtersHaveActive,
} from '@/lib/browse/browseQuery'
import { rememberCatalogScroll } from '@/lib/browse/catalogScrollRestore'
import { filterArtworks } from '@/lib/browse/matchArtwork'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

type BrowseGalleryProps = {
  mode: ArtworkListing
}

export default function BrowseGallery({ mode }: BrowseGalleryProps) {
  // Hook loads API catalog, maps to UI Artwork[], filters, paginates, and handles errors.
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
    priceBounds,
    totalPages,
    page,
    pageStart,
    pageSize,
    visibleArtworks,
    resultsTopRef,
    pathname,
    searchKey,
  } = useCatalogBrowse({
    mode,
    // Soft fail message when getArtworks throws or returns null.
    errorMessage: 'These pieces did not load. Try again in a moment.',
  })

  // Mobile filter sheet preview count before filters are committed to the URL.
  const previewCount = useCallback(
    (draft: typeof filters) => filterArtworks(catalog, draft, mode).length,
    [catalog, mode],
  )

  // Remember scroll position when navigating to a detail page.
  const onCardNavigate = useCallback(() => {
    rememberCatalogScroll(pathname, searchKey)
  }, [pathname, searchKey])

  const hasActiveFilters = filtersHaveActive(filters, mode)
  // Range label uses the filtered list length after URL filters apply.
  const rangeLabel =
    filtered.length === 0
      ? '0 pieces'
      : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filtered.length)} of ${filtered.length}`

  return (
    <CatalogBrowseShell
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      // Skeleton while getArtworks is in flight.
      loadingUI={<BrowseGalleryFallback />}
      // Soft fail when the catalog fetch fails.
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
        // Filter sidebar receives the full mapped catalog for facet counts.
        <BrowseFiltersSidebar
          mode={mode}
          filters={filters}
          catalog={catalog}
          resultCount={filtered.length}
          previewCount={previewCount}
          dateBounds={dateBounds}
          priceBounds={priceBounds}
          onChange={commitFilters}
          onClear={clearFilters}
        />
      }
    >
      <BrowseResultsSearch
        id={`${mode}-browse-search`}
        label={mode === 'shop' ? 'Listing Search' : 'Portfolio Search'}
        placeholder="Title, medium, or category"
        value={filters.queries.join(' ')}
        onChange={(raw) =>
          commitFilters({
            ...filters,
            queries: searchQueryTokens(raw),
          })
        }
      />

      <div className="browse-results__toolbar">
        <p className="browse-results__range" aria-live="polite">
          {loading ? 'Loading pieces…' : rangeLabel}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="browse-results__clear" onClick={clearFilters}>
            Clear all
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        // Empty state after a successful fetch with no matching mapped artworks.
        <div className="browse-empty">
          <p className="browse-empty__title">No matching pieces</p>
          <p className="browse-empty__lede">
            Adjust or clear your filters. You can also request a commission.
          </p>
          <div className="browse-empty__actions">
            {hasActiveFilters ? (
              <button type="button" className="browse-empty__action" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
            <Link href="/commission" className="browse-empty__action">
              Request a commission
            </Link>
            <Link href={catalogHref(mode)} className="browse-empty__action">
              View all pieces
            </Link>
          </div>
        </div>
      ) : (
        <div className="browse-grid-wrap">
          <ul className="product-grid">
            {/* Each card receives one mapped Artwork from visibleArtworks. */}
            {visibleArtworks.map((artwork) => (
              <li key={artwork.id}>
                <ArtworkCard artwork={artwork} onNavigate={onCardNavigate} />
              </li>
            ))}
          </ul>

          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      )}
    </CatalogBrowseShell>
  )
}
