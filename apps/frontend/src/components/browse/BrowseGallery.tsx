'use client'

// Main shop and portfolio grid.
// URL search params are the source of truth for filters and page.
// Data hop: useCatalogBrowse then getArtworks + getArtworkFacets (gateway) then one server page of UiArtwork.
// RSC may seed the first page via initialSeed so public routes skip a duplicate mount fetch.
// commitFilters and goToPage soft-write the URL with history.replaceState, then refetch page + facets.
// Facet chip counts feed BrowseFiltersSidebar. They come from getArtworkFacets, not a full catalog dump.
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

const PRIORITY_CARD_COUNT = 4

export default function BrowseGallery({ mode, initialSeed }: BrowseGalleryProps) {
  const isShop = mode === 'shop'
  // Hook owns URL filter parse, soft replaceState writes, server page fetch, facets, and pagination.
  const {
    filters,
    loading,
    hasSettled,
    error,
    retry,
    commitFilters,
    clearFilters,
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
    visibleArtworks,
    resultsTopRef,
    pathname,
    searchKey,
  } = useCatalogBrowse({
    mode,
    errorMessage: isShop
      ? "We couldn't load the shop. Try again in a moment."
      : "We couldn't load the portfolio. Try again in a moment.",
    initialSeed,
  })

  const onCardNavigate = useCallback(() => {
    rememberCatalogScroll(pathname, searchKey)
  }, [pathname, searchKey])

  const hasActiveFilters = filtersHaveActive(filters, mode)
  const rangeLabel =
    filteredCount === 0
      ? '0 pieces'
      : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filteredCount)} of ${filteredCount}`
  const rangeWithQuery = `${rangeLabel}${formatResultsQuerySuffix(filters.queries)}`

  return (
    <CatalogBrowseShell
      loading={loading}
      hasSettled={hasSettled}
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
          resultCount={filteredCount}
          facetCounts={facetCounts}
          loadPreviewCount={loadPreviewCount}
          loadDraftFacetCounts={loadDraftFacetCounts}
          dateBounds={dateBounds}
          priceBounds={priceBounds}
          onChange={commitFilters}
          onClear={clearFilters}
          catalogUnavailable={Boolean(error)}
        />
      }
    >
      <div className="browse-results__toolbar">
        <p className="browse-results__range" aria-live="polite">
          {loading ? 'Loading…' : rangeWithQuery}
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
            <Link href={catalogHref(mode)} className="browse-empty__action">
              View all pieces
            </Link>
          </div>
        </div>
      ) : (
        <div className="browse-grid-wrap">
          <ul className="product-grid">
            {visibleArtworks.map((artwork, index) => (
              <li key={artwork.id}>
                <ArtworkCard
                  artwork={artwork}
                  onNavigate={onCardNavigate}
                  priority={index < PRIORITY_CARD_COUNT}
                />
              </li>
            ))}
          </ul>

          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </div>
      )}
    </CatalogBrowseShell>
  )
}
