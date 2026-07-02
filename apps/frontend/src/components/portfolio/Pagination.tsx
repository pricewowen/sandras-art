interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export default function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav
      className="mt-10 flex items-center justify-start gap-4"
      aria-label="Portfolio pagination"
    >
      <button
        type="button"
        className="filter-pill min-w-[44px] text-sm disabled:opacity-40"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </button>
      <span className="text-sm font-medium" aria-live="polite">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className="filter-pill min-w-[44px] text-sm disabled:opacity-40"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </button>
    </nav>
  )
}
