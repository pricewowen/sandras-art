// Checkbox facet list for browse category and shop availability filters.
// Counts come from the parent (committed URL facets or mobile draft facets).
// Selection and commit stay in BrowseFiltersSidebar. This component only renders the options.

interface BrowseFilterChipsProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>
  counts: Record<string, number>
  selected: readonly T[]
  onToggle: (value: T) => void
  // When true (catalog unavailable), zero-count options stay clickable so filters can still commit.
  allowEmptyFacets?: boolean
}

// BrowseFilterChips component or type for this screen.
export default function BrowseFilterChips<T extends string>({
  options,
  counts,
  selected,
  onToggle,
  allowEmptyFacets = false,
}: BrowseFilterChipsProps<T>) {
  return (
    <ul className="browse-sidebar__options">
      {options.map((option) => {
        const count = counts[option.value] ?? 0
        const checked = selected.some(
          (value) => value.toLowerCase() === option.value.toLowerCase(),
        )
        const empty = count === 0 && !checked
        return (
          <li key={option.value}>
            <label
              className={`browse-sidebar__option${
                empty && !allowEmptyFacets ? ' browse-sidebar__option--empty' : ''
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={empty && !allowEmptyFacets}
                onChange={() => onToggle(option.value)}
              />
              <span>{option.label}</span>
              <span className="browse-sidebar__facet-count">{count}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}
