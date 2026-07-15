'use client'

import {
  filtersHaveActive,
  type BrowseFilters,
  type CatalogMode,
} from '@/lib/browse/browseQuery'
import { getBrowseFilterChips } from '@/lib/browse/browseFilterChips'

type BrowseActiveFilterPillsProps = {
  filters: BrowseFilters
  mode: CatalogMode
  onChange: (next: BrowseFilters) => void
  onClear?: () => void
  showClear?: boolean
  disabled?: boolean
  className?: string
}

export default function BrowseActiveFilterPills({
  filters,
  mode,
  onChange,
  onClear,
  showClear = true,
  disabled = false,
  className,
}: BrowseActiveFilterPillsProps) {
  if (!filtersHaveActive(filters, mode)) return null

  const chips = getBrowseFilterChips(filters, mode)
  if (chips.length === 0 && !(showClear && onClear)) return null

  return (
    <div className={['browse-active-filters', className].filter(Boolean).join(' ')}>
      {chips.length > 0 ? (
        <ul className="browse-active-filters__list">
          {chips.map((chip) => (
            <li key={chip.key}>
              <button
                type="button"
                className="browse-active-filters__pill"
                onClick={() => onChange(chip.remove(filters))}
                disabled={disabled}
                aria-label={`Remove ${chip.label} filter`}
              >
                <span>{chip.label}</span>
                <span className="browse-active-filters__remove" aria-hidden="true">
                  ×
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {showClear && onClear ? (
        <button
          type="button"
          className="browse-sidebar__clear"
          onClick={onClear}
          disabled={disabled}
        >
          Clear all
        </button>
      ) : null}
    </div>
  )
}
