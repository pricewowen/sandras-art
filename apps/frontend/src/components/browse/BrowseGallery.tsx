'use client'

// Main shop and portfolio grid.
// URL search params are the source of truth for filters and page.
// Data hop: useCatalogBrowse then getArtworks + getArtworkFacets (gateway) then one server page of UiArtwork.
// RSC may seed the first page via initialSeed so public routes skip a duplicate mount fetch.
import ArtworkCard from '@/components/artwork/ArtworkCard'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import BrowseGalleryFallback from '@/components/browse/BrowseGalleryFallback'
import { formatResultsQuerySuffix } from '@/components/browse/BrowseResultsQuery'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import { catalogHref, filtersHaveActive } from '@/lib/browse/browseQuery'
import { rememberCatalogScroll } from '@/lib/browse/catalogScrollRestore'
import type { BrowseSeedLoad } from '@/lib/search/catalog'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

type BrowseGalleryProps = {
  // 'shop' or 'portfolio'. Controls listing filter sent to artwork-service.
  mode: ArtworkListing
  /** Optional RSC-seeded page + facets so public pages skip the client mount fetch. */
  initialSeed?: BrowseSeedLoad
}

export default function BrowseGallery({ mode, initialSeed }: BrowseGalleryProps) {
  // Hook owns URL filter parse, server page fetch, facets, and pagination commits.
  const {
    filters,
    loading,
    error,
    retry,
    // Rewrites catalog URL filters (drops stale ?page=) then refetches one server page.
    commitFilters,
    clearFilters,
    // Writes ?page= into the URL. Server returns that slice only. No client-side full list.
    goToPage,
    filteredCount,
    dateBounds,
    priceBounds,
    facetCounts,
    loadPreviewCount,
    loadDraftFacetCounts,
    totalPages,
    page,
    pageStart,
    pageSize,
    // Current server page of mapped cards only. Older pages are not kept in memory.
    visibleArtworks,
    resultsTopRef,
    pathname,
    searchKey,
  } = useCatalogBrowse({
    mode,
    errorMessage: 'These pieces did not load. Try again in a moment.',
    initialSeed,
  })

  // Stash scroll before detail navigation so Back can restore this catalog URL position.
  const onCardNavigate = useCallback(() => {
    rememberCatalogScroll(pathname, searchKey)
  }, [pathname, searchKey])

  // Active URL filters (beyond defaults) unlock Clear all in the results toolbar.
  const hasActiveFilters = filtersHaveActive(filters, mode)
  // Range uses server totalItems. pageStart is derived from the URL page and PAGE_SIZE.
  const rangeLabel =
    filteredCount === 0
      ? '0 pieces'
      : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filteredCount)} of ${filteredCount}`
  // Append quoted q terms from URL filters.queries when the visitor searched.
  const rangeWithQuery = `${rangeLabel}${formatResultsQuerySuffix(filters.queries)}`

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
        // Sidebar commits change the catalog URL. Parent hook then loads a new server page.
        <BrowseFiltersSidebar
          mode={mode}
          filters={filters}
          resultCount={filteredCount}
          facetCounts={facetCounts}
          loadPreviewCount={loadPreviewCount}
          loadDraftFacetCounts={loadDraftFacetCounts}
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
          <button type="button" className="browse-results__clear" onClick={clearFilters}>
            Clear all
          </button>
        ) : null}
      </div>

      {filteredCount === 0 ? (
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
            {/* catalogHref drops all URL filters for a clean mode listing. */}
            <Link href={catalogHref(mode)} className="browse-empty__action">
              View all pieces
            </Link>
          </div>
        </div>
      ) : (
        <div className="browse-grid-wrap">
          <ul className="product-grid">
            {visibleArtworks.map((artwork) => (
              <li key={artwork.id}>
                <ArtworkCard artwork={artwork} onNavigate={onCardNavigate} />
              </li>
            ))}
          </ul>

          {/* Page buttons update ?page= in the URL. Server pagination loads that slice next. */}
          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      )}
    </CatalogBrowseShell>
  )
}
