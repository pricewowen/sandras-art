import {
  BROWSE_CATEGORY_OPTIONS,
  BROWSE_MEDIUM_OPTIONS,
  formatCreatedDate,
  hasDimensionFilter,
  hasStatusFilter,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'
import { formatPrice } from '@/lib/formatPrice'

export type BrowseFilterChip = {
  key: string
  label: string
  remove: (filters: BrowseFilters) => BrowseFilters
}

function withoutQueries(filters: BrowseFilters): BrowseFilters {
  return { ...filters, queries: [] }
}

/** Active filter chips shared by customer browse + admin catalog desks. */
export function getBrowseFilterChips(
  filters: BrowseFilters,
  mode: CatalogMode,
): BrowseFilterChip[] {
  const chips: BrowseFilterChip[] = []

  for (const query of filters.queries) {
    chips.push({
      key: `q:${query}`,
      label: `"${query}"`,
      remove: (next) => ({
        ...next,
        queries: next.queries.filter((item) => item !== query),
      }),
    })
  }

  if (mode === 'shop' && hasStatusFilter(filters)) {
    const status = filters.statuses[0]!
    chips.push({
      key: `status:${status}`,
      label: status,
      remove: (next) => withoutQueries({ ...next, statuses: [] }),
    })
  }

  for (const category of filters.categories) {
    const label =
      BROWSE_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category
    chips.push({
      key: `category:${category}`,
      label,
      remove: (next) =>
        withoutQueries({
          ...next,
          categories: next.categories.filter((item) => item !== category),
        }),
    })
  }

  for (const medium of filters.mediums) {
    const label =
      BROWSE_MEDIUM_OPTIONS.find((option) => option.value === medium)?.label ?? medium
    chips.push({
      key: `medium:${medium}`,
      label,
      remove: (next) =>
        withoutQueries({
          ...next,
          mediums: next.mediums.filter((item) => item !== medium),
        }),
    })
  }

  if (mode === 'shop') {
    if (filters.minPrice != null || filters.maxPrice != null) {
      const min = filters.minPrice != null ? formatPrice(filters.minPrice) : null
      const max = filters.maxPrice != null ? formatPrice(filters.maxPrice) : null
      const label =
        min && max ? `${min}–${max}` : min ? `From ${min}` : max ? `Up to ${max}` : 'Price'
      chips.push({
        key: 'price',
        label,
        remove: (next) => {
          const cleared = { ...next }
          delete cleared.minPrice
          delete cleared.maxPrice
          return withoutQueries(cleared)
        },
      })
    }
  }

  if (hasDimensionFilter(filters)) {
    const unit = filters.dimUnit || 'in'
    const parts: string[] = []
    if (filters.dimWidth != null) parts.push(`W ≤ ${filters.dimWidth}${unit}`)
    if (filters.dimHeight != null) parts.push(`H ≤ ${filters.dimHeight}${unit}`)
    chips.push({
      key: 'size',
      label: parts.join(' · ') || 'Size',
      remove: (next) => {
        const cleared = { ...next, dimUnit: 'in' as const }
        delete cleared.dimWidth
        delete cleared.dimHeight
        return withoutQueries(cleared)
      },
    })
  }

  if (mode === 'portfolio') {
    if (filters.dateFrom) {
      chips.push({
        key: 'from',
        label: `From ${formatCreatedDate(filters.dateFrom) ?? filters.dateFrom}`,
        remove: (next) => {
          const cleared = { ...next }
          delete cleared.dateFrom
          return withoutQueries(cleared)
        },
      })
    }
    if (filters.dateTo) {
      chips.push({
        key: 'to',
        label: `To ${formatCreatedDate(filters.dateTo) ?? filters.dateTo}`,
        remove: (next) => {
          const cleared = { ...next }
          delete cleared.dateTo
          return withoutQueries(cleared)
        },
      })
    }
  }

  if (filters.sort === 'oldest') {
    chips.push({
      key: 'sort',
      label: 'Oldest first',
      remove: (next) => {
        const cleared = { ...next }
        delete cleared.sort
        return withoutQueries(cleared)
      },
    })
  }

  return chips
}
