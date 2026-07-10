'use client'

interface CatalogPaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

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

export default function CatalogPagination({
  page,
  totalPages,
  onPageChange,
}: CatalogPaginationProps) {
  const safeTotal = Math.max(1, totalPages)
  const safePage = Math.min(Math.max(1, page), safeTotal)
  const pages = pageWindow(safePage, safeTotal)
  const atFirst = safePage <= 1
  const atLast = safePage >= safeTotal

  return (
    <nav className="catalog-pagination" aria-label="Catalog pages">
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={atFirst}
        aria-label="First page"
        onClick={() => onPageChange(1)}
      >
        First
      </button>
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={atFirst}
        aria-label="Previous page"
        onClick={() => onPageChange(safePage - 1)}
      >
        Previous
      </button>

      <ul className="catalog-pagination__pages">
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
                onClick={() => onPageChange(pageNumber)}
              >
                {pageNumber}
              </button>
            </li>
          )
        })}
        {pages[pages.length - 1] != null && pages[pages.length - 1]! < safeTotal ? (
          <li className="catalog-pagination__ellipsis" aria-hidden>
            …
          </li>
        ) : null}
      </ul>

      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={atLast}
        aria-label="Next page"
        onClick={() => onPageChange(safePage + 1)}
      >
        Next
      </button>
      <button
        type="button"
        className="catalog-pagination__btn"
        disabled={atLast}
        aria-label="Last page"
        onClick={() => onPageChange(safeTotal)}
      >
        Last
      </button>
    </nav>
  )
}
