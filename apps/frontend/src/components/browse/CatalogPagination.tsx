'use client'

// Page number controls for the server-paginated artwork grid.
// Parent owns page in the catalog URL via useCatalogBrowse goToPage.
// Changing page soft-writes ?page= with history.replaceState, then the hook fetches that slice.
// Facets stay tied to the current filters. Only the artwork page slice changes on page clicks.
// This UI never slices a full in-memory catalog. Only one server page is shown at a time.
import { clamp } from '@/lib/ui'

interface CatalogPaginationProps {
  // 1-based page mirrored from the URL after clamp against totalPages.
  page: number
  // Server totalPages from getArtworks. Normalized to at least 1 upstream.
  totalPages: number
  // Writes the chosen page into the URL. Parent refetches. Does not mutate local arrays.
  onPageChange: (page: number) => void
}

// Build a sliding window of page numbers around the current page.
function pageWindow(current: number, total: number, size = 5): number[] {
  if (total <= size) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const half = Math.floor(size / 2)
  let start = Math.max(1, current - half)
  let end = start + size - 1

  if (end > total) {
    end = total
    start = Math.max(1, end - size + 1)
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

function ChevronLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M14.7 5.3a1 1 0 0 1 0 1.4L9.4 12l5.3 5.3a1 1 0 1 1-1.4 1.4l-6-6a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.4 0Z"
      />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M9.3 5.3a1 1 0 0 1 1.4 0l6 6a1 1 0 0 1 0 1.4l-6 6a1 1 0 1 1-1.4-1.4l5.3-5.3-5.3-5.3a1 1 0 0 1 0-1.4Z"
      />
    </svg>
  )
}

export default function CatalogPagination({
  page,
  totalPages,
  onPageChange,
}: CatalogPaginationProps) {
  // Clamp against a bad URL page or stale totals so buttons stay safe.
  const safeTotal = Math.max(1, totalPages)
  const safePage = clamp(page, 1, safeTotal)
  const pages = pageWindow(safePage, safeTotal)
  const atFirst = safePage <= 1
  const atLast = safePage >= safeTotal

  return (
    <nav className="catalog-pagination" aria-label="Catalog pages">
      <button
        type="button"
        className="catalog-pagination__arrow artwork-strip__btn btn-pill btn-pill--secondary"
        disabled={atFirst}
        aria-label="Previous page"
        // Asks the parent for the previous server page via URL rewrite.
        onClick={() => onPageChange(safePage - 1)}
      >
        <ChevronLeftIcon />
      </button>

      <ul className="catalog-pagination__pages">
        {/* Leading ellipsis when the window does not start at page 1. */}
        {pages[0] != null && pages[0] > 1 ? (
          <li className="catalog-pagination__ellipsis" aria-hidden>
            …
          </li>
        ) : null}
        {pages.map((pageNumber) => {
          const current = pageNumber === safePage
          return (
            <li key={pageNumber}>
              <button
                type="button"
                className={`catalog-pagination__page${current ? ' catalog-pagination__page--current' : ''}`}
                aria-label={`Page ${pageNumber}`}
                aria-current={current ? 'page' : undefined}
                // Jump to that server page. Filters in the URL stay as they are.
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            </li>
          )
        })}
        {/* Trailing ellipsis when more pages exist past the window. */}
        {pages[pages.length - 1] != null && pages[pages.length - 1]! < safeTotal ? (
          <li className="catalog-pagination__ellipsis" aria-hidden>
            …
          </li>
        ) : null}
      </ul>

      <button
        type="button"
        className="catalog-pagination__arrow artwork-strip__btn btn-pill btn-pill--secondary"
        disabled={atLast}
        aria-label="Next page"
        // Asks the parent for the next server page via URL rewrite.
        onClick={() => onPageChange(safePage + 1)}
      >
        <ChevronRightIcon />
      </button>
    </nav>
  )
}
