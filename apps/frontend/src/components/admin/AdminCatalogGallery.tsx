'use client'

// Client catalog grid. Loads artworks through the gateway with admin JWT context.
// Filters and pagination reuse browse helpers. Rows open multipart edit forms.
import AdminArtworkRow from '@/components/admin/AdminArtworkRow'
import BrowseFiltersSidebar from '@/components/browse/BrowseFiltersSidebar'
import BrowseResultsSearch from '@/components/browse/BrowseResultsSearch'
import CatalogBrowseShell from '@/components/browse/CatalogBrowseShell'
import CatalogPagination from '@/components/browse/CatalogPagination'
import { Button } from '@/components/ui/Button'
import { useCatalogBrowse } from '@/hooks/useCatalogBrowse'
import { filtersHaveActive } from '@/lib/browse/browseQuery'
import { filterArtworks } from '@/lib/browse/matchArtwork'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import type { ArtworkListing } from '@/types'
import Link from 'next/link'
import { useCallback } from 'react'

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

  // Shared browse hook hits artwork API and syncs URL filters plus pagination.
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
    // List refetches after multipart create, update, or delete via custom event.
  })

  // Sidebar shows how many rows would match draft filters before commit.
  const previewCount = useCallback(
    (draft: typeof filters) => filterArtworks(catalog, draft, listing).length,
    [catalog, listing],
  )

  const filtersActive = filtersHaveActive(filters, listing)
  const catalogEmpty = !loading && catalog.length === 0
  const filtersEmpty = !loading && catalog.length > 0 && filtered.length === 0

  // Three empty states. No catalog, no filter match, or normal row list.
  return (
    <CatalogBrowseShell
      className="browse-layout admin-catalog"
      loading={loading}
      error={error}
      resultsTopRef={resultsTopRef}
      loadingUI={
        // Skeleton mirrors desk row layout while artwork catalog loads.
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
        // Gateway or network failure with retry that re-runs useCatalogBrowse.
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
      <BrowseResultsSearch
        id={`${listing}-catalog-search`}
        label={isShop ? 'Listing Search' : 'Portfolio Search'}
        placeholder={isShop ? 'Title, medium, or category' : 'Title, medium, or category'}
        value={filters.queries.join(' ')}
        onChange={(raw) =>
          commitFilters({
            ...filters,
            queries: searchQueryTokens(raw),
          })
        }
      />
      <div className="browse-results__toolbar admin-catalog__toolbar">
        <p className="admin-catalog__range" aria-live="polite">
          {filtered.length === 0
            ? `0 ${nounPlural}`
            : `Showing ${pageStart + 1} to ${Math.min(pageStart + pageSize, filtered.length)} of ${filtered.length}`}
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
        // No rows yet for this listing type. CTA goes to multipart create form.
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
        // Catalog has items but active URL filters exclude every row.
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
