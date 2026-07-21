'use client'

import AdminArtworkRow from '@/components/admin/AdminArtworkRow'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import { filtersHaveActive } from '@/lib/browse/browseQuery'
import { filterArtworks } from '@/lib/browse/matchArtwork'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

type AdminCatalogGalleryProps = {
  listing: ArtworkListing
}

export default function AdminCatalogGallery({ listing }: AdminCatalogGalleryProps) {
  const isShop = listing === 'shop'
  const nounPlural = isShop ? 'listings' : 'works'
  const addLabel = isShop ? 'Add Listing' : 'Add Work'
  const addHref = `/admin/artworks/new?listing=${listing}`

  // Shared browse hook loads URL filters and paged artworks for this listing.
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
  } = useCatalogBrowse({
    mode: listing,
    errorMessage: `Your ${nounPlural} did not load. Try again.`,
    applyListedSort: true,
    // Do not force-refresh on every mount — that wiped the shared search catalog
    // and left header search with only static About/Contact pages after login.
  })

  const previewCount = useCallback(
    (draft: typeof filters) => filterArtworks(catalog, draft, listing).length,
    [catalog, listing],
  )

  return (
    <CatalogBrowseShell
      className="browse-layout admin-catalog"
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      loadingUI={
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
      errorUI={
        <div className="admin-error-block" role="alert">
          <p className="admin-notice">{error}</p>
          <button type="button" className="browse-empty__action" onClick={retry}>
            Try again
          </button>
        </div>
      }
      sidebar={
        <BrowseFiltersSidebar
          mode={listing}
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
        <p className="admin-catalog__range" aria-live="polite">
          {filtered.length === 0
            ? `0 ${nounPlural}`
            : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filtered.length)} of ${filtered.length}`}
        </p>
        {filtersHaveActive(filters, listing) ? (
          <button type="button" className="browse-results__clear" onClick={clearFilters}>
            Clear all
          </button>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="admin-dash-empty">
          <p className="admin-dash-empty__text">No {nounPlural} match these filters.</p>
          {filtersHaveActive(filters, listing) ? (
            <button type="button" className="browse-empty__action" onClick={clearFilters}>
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

          <ul className="admin-desk-list">
            {visibleArtworks.map((artwork) => (
              <li key={artwork.id}>
                <AdminArtworkRow artwork={artwork} listing={listing} />
              </li>
            ))}
          </ul>

          <CatalogPagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </>
      )}
    </CatalogBrowseShell>
  )
}
