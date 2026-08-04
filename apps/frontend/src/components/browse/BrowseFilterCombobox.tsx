'use client'

// Searchable multi-select for Materials and Style on the browse sidebar.
// Select-only. Does not create new taxonomy values. Facet counts come from GET /artworks/facets.
// Category uses fixed BrowseFilterChips (Wall Art / Tables) instead.
// Parent BrowseFiltersSidebar owns URL commit and draft sheet state.

// Searchable multi-select combobox for browse Materials / Style.
// Matches admin TaxonomyPicker chrome (select-only: no Add / create).
// Facet counts sit beside each option. Parent owns URL/draft commit via onChange.
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'

// One taxonomy value plus the label shown in the option list and as a chip once selected.
export type BrowseFilterComboboxOption = {
  value: string
  label: string
}

// counts map comes from GET /artworks/facets and drives which options look greyed out.
type BrowseFilterComboboxProps = {
  label: string
  id?: string
  options: ReadonlyArray<BrowseFilterComboboxOption>
  counts: Record<string, number>
  selected: readonly string[]
  onChange: (next: string[]) => void
  // When true (catalog unavailable), zero-count options stay clickable.
  allowEmptyFacets?: boolean
}

// Case-insensitive check so a taxonomy value typed with different casing still matches what is already selected.
function isSelected(selected: readonly string[], value: string): boolean {
  const key = value.toLowerCase()
  return selected.some((item) => item.toLowerCase() === key)
}

export default function BrowseFilterCombobox({
  label,
  id,
  options,
  counts,
  selected,
  onChange,
  allowEmptyFacets = false,
}: BrowseFilterComboboxProps) {
  // Falls back to a generated id when the parent does not pass one, keeps label and input linked either way.
  const reactId = useId()
  const fieldId = id ?? `browse-filter-${reactId}`
  const listboxId = `${fieldId}-listbox`
  // Used below to detect clicks outside the whole control so the popover can close itself.
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Free text the user is typing to filter the option list, separate from the committed selected values.
  const [draft, setDraft] = useState('')
  // Popover visibility, opened on focus or typing and closed on outside click, escape, or a selection via Enter.
  const [open, setOpen] = useState(false)

  // Rebuilds the chip list from the selected values, falling back to a plain value label if the option was removed from the taxonomy.
  const selectedOptions = useMemo(() => {
    const out: BrowseFilterComboboxOption[] = []
    const seen = new Set<string>()
    for (const value of selected) {
      const key = value.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      const match = options.find((option) => option.value.toLowerCase() === key)
      out.push(match ?? { value, label: value })
    }
    return out
  }, [options, selected])

  // Client-side filter only. All options were already fetched with their facet counts, nothing is refetched per keystroke.
  const draftQuery = draft.trim().toLowerCase()
  const filtered = useMemo(() => {
    if (!draftQuery) return [...options]
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(draftQuery) ||
        option.value.toLowerCase().includes(draftQuery),
    )
  }, [options, draftQuery])

  useEffect(() => {
    // Listeners only need to exist while the popover is open, avoids extra work on every render otherwise.
    if (!open) return
    // Closes the popover when a pointer event lands outside this control's root element.
    function onPointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null
      if (!target || !rootRef.current?.contains(target)) {
        setOpen(false)
      }
    }
    // Escape closes the popover and moves focus off the input, matching normal combobox behavior.
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false)
        inputRef.current?.blur()
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  // Flip a multi-select value in local filter or form state.
  // Adds or removes one value from the selection. Parent's onChange then commits the new filter set.
  function toggle(value: string) {
    const key = value.toLowerCase()
    if (isSelected(selected, value)) {
      onChange(selected.filter((item) => item.toLowerCase() !== key))
      return
    }
    const option = options.find((item) => item.value.toLowerCase() === key)
    onChange([...selected, option?.value ?? value])
  }

  // Chip x buttons call this directly, same removal logic as unchecking the option in the list.
  function removeChip(value: string) {
    const key = value.toLowerCase()
    onChange(selected.filter((item) => item.toLowerCase() !== key))
  }

  // Enter selects the first enabled match without requiring a mouse click, mirrors typical combobox keyboard support.
  function onDraftKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      const match = filtered.find((option) => {
        const count = counts[option.value] ?? 0
        const checked = isSelected(selected, option.value)
        const empty = count === 0 && !checked
        return !(empty && !allowEmptyFacets)
      })
      // Skips options that are disabled because their facet count is zero, unless allowEmptyFacets says otherwise.
      if (match) toggle(match.value)
    // Backspace on an empty input removes the last chip, a common multi-select shortcut.
    } else if (event.key === 'Backspace' && !draft && selectedOptions.length > 0) {
      removeChip(selectedOptions[selectedOptions.length - 1]!.value)
    }
  }

  // Placeholder swaps to a running count once at least one value is selected, so the chips stay readable.
  const placeholder =
    selectedOptions.length === 0
      ? `Search ${label.toLowerCase()}…`
      : `${selectedOptions.length} selected`

  return (
    <div
      ref={rootRef}
      className={`taxonomy-picker taxonomy-picker--browse${
        open ? ' taxonomy-picker--open' : ''
      }`}
    >
      <div className="taxonomy-picker__control">
        <div
          className="taxonomy-picker__field field-control"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              event.preventDefault()
              inputRef.current?.focus()
            }
          }}
        >
          {selectedOptions.map((option) => (
            <button
              key={option.value.toLowerCase()}
              type="button"
              className="taxonomy-picker__chip"
              aria-label={`Remove ${option.label}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => removeChip(option.value)}
            >
              <span>{option.label}</span>
              <span className="taxonomy-picker__chip-x" aria-hidden>
                ×
              </span>
            </button>
          ))}
          <input
            ref={inputRef}
            id={fieldId}
            className="taxonomy-picker__input"
            type="text"
            value={draft}
            placeholder={placeholder}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-label={label}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              setDraft(event.target.value)
              setOpen(true)
            }}
            onKeyDown={onDraftKeyDown}
          />
        </div>

        {open ? (
          <div
            // Only mounted while open is true, so closed state costs nothing extra in the DOM.
            id={listboxId}
            className="taxonomy-picker__popover"
            role="listbox"
            aria-label={`${label} options`}
            aria-multiselectable="true"
            onMouseDown={(event) => {
              event.preventDefault()
            }}
          >
            <ul className="taxonomy-picker__list" role="presentation">
              {/* Distinguish an empty taxonomy list from a search that just has no matches. */}
              {filtered.length === 0 ? (
                <li className="taxonomy-picker__empty">
                  {options.length === 0 ? 'No options available.' : 'No matches.'}
                </li>
              ) : (
                filtered.map((option) => {
                  const count = counts[option.value] ?? 0
                  const checked = isSelected(selected, option.value)
                  const empty = count === 0 && !checked
                  // Zero-count options stay clickable only when the catalog facet call failed, so filtering never traps the user.
                  const disabled = empty && !allowEmptyFacets
                  const optionId = `${fieldId}-${option.value
                    .toLowerCase()
                    .replace(/\s+/g, '-')}`
                  return (
                    <li
                      key={option.value.toLowerCase()}
                      role="option"
                      aria-selected={checked}
                    >
                      <label
                        className={`taxonomy-picker__option${
                          disabled ? ' taxonomy-picker__option--empty' : ''
                        }`}
                        htmlFor={optionId}
                      >
                        <input
                          id={optionId}
                          className="taxonomy-picker__checkbox"
                          type="checkbox"
                          checked={checked}
                          disabled={disabled}
                          onChange={() => toggle(option.value)}
                        />
                        <span className="taxonomy-picker__option-label">
                          {option.label}
                        </span>
                        <span className="browse-sidebar__facet-count">{count}</span>
                      </label>
                    </li>
                  )
                })
              )}
            </ul>
            {/* Live region announces the running selection count for screen reader users as chips are added or removed. */}
            <div className="taxonomy-picker__popover-footer">
              <p className="taxonomy-picker__count" aria-live="polite">
                {selectedOptions.length} selected
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
