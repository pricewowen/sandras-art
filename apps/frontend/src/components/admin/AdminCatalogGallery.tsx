'use client'

// Client catalog grid for shop listings and portfolio works on the studio desk.
// BFF session: browser calls same-origin /api/v1. HttpOnly cookie JWT is attached by the BFF proxy.
// Then gateway :8082 then artwork-service. Filters and facets reuse public browse helpers.
// Rows open the multipart edit form. Add links go to create with listing query context.
import AdminArtworkRow from '@/components/admin/AdminArtworkRow'
import { AdminDeskLoadError } from '@/components/admin/AdminDeskLoadState'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import { formatResultsQuerySuffix } from '@/components/browse/BrowseResultsQuery'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { Button } from '@/components/ui/Button'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import { filtersHaveActive } from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'

type AdminCatalogGalleryProps = {
  listing: ArtworkListing
  addLabel: string
  addHref: string
}

export default function AdminCatalogGallery({
  listing,
  addLabel,
  addHref,
}: AdminCatalogGalleryProps) {
  const isShop = listing === 'shop'
  const nounPlural = isShop ? 'listings' : 'works'
  const nounSingular = isShop ? 'listing' : 'work'

  // Shared browse hook hits artwork page + facets through the BFF session, then syncs URL filters.
  const {
    filters,
    loading,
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
  } = useCatalogBrowse({
    mode: listing,
    errorMessage: `Your ${nounPlural} did not load. Try again.`,
  })

  const filtersActive = filtersHaveActive(filters, listing)
  // Empty catalog vs filters-no-match drive different empty UI and CTAs.
  const catalogEmpty = !loading && filteredCount === 0 && !filtersActive
  const filtersEmpty = !loading && filteredCount === 0 && filtersActive

  return (
    <CatalogBrowseShell
      className="browse-layout admin-catalog"
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      loadingUI={
        // Skeleton mirrors sidebar plus desk rows while BFF browse load runs.
        <div className="browse-layout admin-catalog">
          <div className="browse-sidebar" aria-hidden>
            <div className="skeleton h-64 w-full rounded-md" />
          </div>
          <div className="browse-results">
            <ul className="admin-desk-list" aria-hidden>
              {[1, 2, 3, 4, 5].map((key) => (
                <li key={key} className="admin-desk-row admin-desk-row--skel">
                  <div className="skeleton admin-desk-row__thumb" />
                  <div className="admin-desk-row__meta">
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
      }
      errorUI={<AdminDeskLoadError message={error ?? ''} onRetry={retry} />}
      sidebar={
        // Same browse facet sidebar as public shop or portfolio, committed through useCatalogBrowse.
        <BrowseFiltersSidebar
          mode={listing}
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
      <div className="browse-results__toolbar admin-catalog__toolbar">
        <p className="admin-catalog__range" aria-live="polite">
          {(filteredCount === 0
            ? `0 ${nounPlural}`
            : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filteredCount)} of ${filteredCount}`) +
            formatResultsQuerySuffix(filters.queries)}
        </p>
        <div className="admin-catalog__toolbar-actions">
          {filtersActive ? (
            <button type="button" className="browse-results__clear" onClick={clearFilters}>
              Clear all
            </button>
          ) : null}
          <Button href={addHref} variant="primary" size="compact">
            {addLabel}
          </Button>
        </div>
      </div>

      {catalogEmpty ? (
        <div className="browse-empty">
          <p className="browse-empty__title">No {nounPlural} yet</p>
          <p className="browse-empty__lede">
            Create your first {nounSingular} to show it here.
          </p>
          <div className="browse-empty__actions">
            <Link href={addHref} className="browse-empty__action">
              {addLabel}
            </Link>
          </div>
        </div>
      ) : filtersEmpty ? (
        <div className="browse-empty">
          <p className="browse-empty__title">No {nounPlural} match these filters</p>
          <p className="browse-empty__lede">
            Adjust or clear your filters. You can also add a new {nounSingular}.
          </p>
          <div className="browse-empty__actions">
            {filtersActive ? (
              <button type="button" className="browse-empty__action" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
            <Link href={addHref} className="browse-empty__action">
              {addLabel}
            </Link>
            <button type="button" className="browse-empty__action" onClick={clearFilters}>
              View all {nounPlural}
            </button>
          </div>
        </div>
      ) : (
        <>
          <ul className="admin-desk-list">
            {visibleArtworks.map((artwork) => (
              <li key={artwork.id}>
                {/* Row opens edit with listing query so shop vs portfolio context is preserved. */}
                <AdminArtworkRow artwork={artwork} listing={listing} />
              </li>
            ))}
          </ul>

          {/* Client-side page window from useCatalogBrowse. No extra BFF fetch on page change. */}
          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </>
      )}
    </CatalogBrowseShell>
  )
}
