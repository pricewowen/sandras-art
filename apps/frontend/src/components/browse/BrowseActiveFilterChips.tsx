'use client'

import {
  activeBrowseFilterChips,
  clearBrowseFilterChip,
  type BrowseFilters,
} from '@/lib/browse/browseQuery'
import type { ArtworkListing } from '@/types'

type BrowseActiveFilterChipsProps = {
  mode: ArtworkListing
  filters: BrowseFilters
  onChange: (next: BrowseFilters) => void
  onClear: () => void
}

export default function BrowseActiveFilterChips({
  mode,
  filters,
  onChange,
  onClear,
}: BrowseActiveFilterChipsProps) {
  const chips = activeBrowseFilterChips(filters, mode)
  if (chips.length === 0) return null

  return (
    <div className="browse-filter-chips" aria-label="Active filters">
      <ul className="browse-filter-chips__list">
        {chips.map((chip) => (
          <li key={chip.key}>
            <button
              type="button"
              className="browse-filter-chips__chip"
              onClick={() => onChange(clearBrowseFilterChip(filters, chip.key))}
              aria-label={`Remove filter ${chip.label}`}
            >
              <span>{chip.label}</span>
              <span className="browse-filter-chips__remove" aria-hidden>
                ×
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="browse-filter-chips__clear" onClick={onClear}>
        Clear all
      </button>
    </div>
  )
}
