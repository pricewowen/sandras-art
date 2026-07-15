'use client'

import AdminArtworkRow from '@/components/admin/AdminArtworkRow'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import { filtersHaveActive, type CatalogMode } from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types/artwork'
import Link from 'next/link'

type AdminCatalogGalleryProps = {
  listing: ArtworkListing
}

export default function AdminCatalogGallery({ listing }: AdminCatalogGalleryProps) {
  const mode: CatalogMode = listing === 'shop' ? 'shop' : 'portfolio'
  const isShop = listing === 'shop'
  const nounPlural = isShop ? 'listings' : 'works'
  const addLabel = isShop ? 'Add Listing' : 'Add Work'
  const addHref = `/admin/artworks/new?listing=${listing}`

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
    listing,
    errorMessage: `Your ${nounPlural} did not load. Try again.`,
    applyListedSort: true,
    forceRefresh: true,
  })

  if (loading) {
    return (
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
    )
  }

  if (error) {
    return (
      <div className="admin-error-block" role="alert">
        <p className="admin-notice">{error}</p>
        <button type="button" className="browse-empty__action" onClick={retry}>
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
        onClear={clearFilters}
      />

      <div className="browse-results" ref={resultsTopRef}>
        {filtered.length === 0 ? (
          <div className="admin-dash-empty">
            <p className="admin-dash-empty__text">No {nounPlural} match these filters.</p>
            {filtersHaveActive(filters, mode) ? (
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
            <p className="admin-catalog__range">
              Showing {pageStart + 1} to {Math.min(pageStart + pageSize, filtered.length)} of{' '}
              {filtered.length}
            </p>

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
      </div>
    </div>
  )
}
