'use client'

// Main shop and portfolio grid.
// Data hop: useCatalogBrowse then getArtworks (api.ts, artwork-service) then mapArtworksToUi then filter then page.
// mode becomes the listing query param so shop and portfolio load different catalog sets.
import ArtworkCard from '@/components/artwork/ArtworkCard'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { formatResultsQuerySuffix } from '@/components/browse/BrowseResultsQuery'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import {
  catalogHref,
  filtersHaveActive,
} from '@/lib/browse/browseQuery'
import { rememberCatalogScroll } from '@/lib/browse/catalogScrollRestore'
import { filterArtworks } from '@/lib/browse/matchArtwork'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

type BrowseGalleryProps = {
  // 'shop' or 'portfolio'. Passed into getArtworks as listing and into client-side filters.
  mode: ArtworkListing
}

export default function BrowseGallery({ mode }: BrowseGalleryProps) {
  // Hook loads API catalog, maps to UiArtwork[], filters, paginates, and handles errors.
  // URL search params become BrowseFilters, then filterArtworks runs on the mapped list.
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
  // Draft filters stay local until Show pieces writes them into the query string.
  const previewCount = useCallback(
    (draft: typeof filters) => filterArtworks(catalog, draft, mode).length,
    [catalog, mode],
  )

  // Remember scroll position when navigating to a detail page.
  // Back from /shop/[id] or /portfolio/[id] can then restore this catalog spot.
  const onCardNavigate = useCallback(() => {
    rememberCatalogScroll(pathname, searchKey)
  }, [pathname, searchKey])

  const hasActiveFilters = filtersHaveActive(filters, mode)
  // Range label uses the filtered list length after URL filters apply.
  const rangeLabel =
    filtered.length === 0
      ? '0 pieces'
      : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filtered.length)} of ${filtered.length}`
  // Appends active search tokens so the toolbar mirrors the query filter.
  const rangeWithQuery = `${rangeLabel}${formatResultsQuerySuffix(filters.queries)}`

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
        // Shop mode shows price and availability. Portfolio mode shows date made instead.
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
      <div className="browse-results__toolbar">
        <p className="browse-results__range" aria-live="polite">
          {loading ? 'Loading pieces…' : rangeWithQuery}
        </p>
        {hasActiveFilters ? (
          // Clears URL filters. Catalog refetch is not needed because filtering is client-side.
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
            {/* Each card receives one mapped UiArtwork. listingType picks shop vs portfolio meta. */}
            {visibleArtworks.map((artwork) => (
              <li key={artwork.id}>
                <ArtworkCard artwork={artwork} onNavigate={onCardNavigate} />
              </li>
            ))}
          </ul>

          {/* Page index goes back into URL params via goToPage in useCatalogBrowse. */}
          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      )}
    </CatalogBrowseShell>
  )
}
