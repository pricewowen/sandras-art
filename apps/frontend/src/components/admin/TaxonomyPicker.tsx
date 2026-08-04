'use client'

// Combobox for materials and styles on the admin ArtworkForm.
// allowCreate lets admins add Title Case freeform values. Category is a fixed Select elsewhere.
// Selected chips become FormData fields, then artwork-service normalizes and joins vocabulary rows.
// Category is a fixed Wall Art / Tables select and does not use this component.

// Combobox-style taxonomy field. Type in the control, then the checklist pops out on focus.
// Catalog options come from usage. Unsaved adds stay in the local list unless allowCreate is false.
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Button } from '@/components/ui/Button'
import {
  TAXONOMY_MAX_NAME_LENGTH,
  titleCaseTaxonomy,
  validateTaxonomyName,
} from '@/lib/taxonomy'

export interface TaxonomyPickerProps {
  label: string
  name: string
  id?: string
  options: readonly string[]
  value: readonly string[]
  max: number
  required?: boolean
  // When false, only catalog options can be chosen.
  allowCreate?: boolean
  error?: string
  hint?: string
  disabled?: boolean
  onChange: (next: string[]) => void
}

// Catalog plus current selections, de-duped case-insensitively and alpha sorted.
// Keeps a selected value visible even if a later catalog fetch drops it.
function mergeOptions(catalog: readonly string[], selected: readonly string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const name of [...catalog, ...selected]) {
    // Shape the value to match what the API and DB expect.
    const normalized = titleCaseTaxonomy(name)
    if (!normalized) continue
    const key = normalized.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(normalized)
  }
  return out.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

// Shared taxonomy field. Materials and Style pass allowCreate true and max 3.
export default function TaxonomyPicker({
  label,
  name,
  id,
  options,
  value,
  max,
  required = false,
  allowCreate = true,
  error,
  hint,
  disabled = false,
  onChange,
}: TaxonomyPickerProps) {
  const reactId = useId()
  const fieldId = id ?? `${name}-${reactId}`
  const errorId = `${fieldId}-error`
  const hintId = `${fieldId}-hint`
  const listboxId = `${fieldId}-listbox`
  // Used below to detect a click outside the whole control so the popover can close itself.
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const [addError, setAddError] = useState<string | undefined>()

  // Normalizes incoming values to Title Case so display and duplicate checks stay consistent no matter how the API returned them.
  const selected = useMemo(
    () => value.map((v) => titleCaseTaxonomy(v)).filter(Boolean),
    [value],
  )
  // Combines catalog options with the current selection so a value just added by this admin shows up right away, even before a refetch.
  const list = useMemo(() => mergeOptions(options, selected), [options, selected])
  const draftQuery = draft.trim().toLowerCase()
  const filtered = useMemo(() => {
    if (!draftQuery) return list
    return list.filter((option) => option.toLowerCase().includes(draftQuery))
  }, [list, draftQuery])
  const atMax = selected.length >= max
  // Shape the value to match what the API and DB expect.
  const draftNormalized = titleCaseTaxonomy(draft)
  // Both the Add button and Enter-to-add gate on this: creation allowed, name valid, not a duplicate, and under the max count.
  const canAddDraft =
    allowCreate &&
    Boolean(draftNormalized) &&
    !validateTaxonomyName(draft, label) &&
    !selected.some((s) => s.toLowerCase() === draftNormalized.toLowerCase()) &&
    !list.some((s) => s.toLowerCase() === draftNormalized.toLowerCase()) &&
    !atMax

  const describedBy =
    [hintId, error || addError ? errorId : null].filter(Boolean).join(' ') || undefined
  const showError = error || addError

  useEffect(() => {
    if (!open) return
    // Closes the popover when a pointer event lands outside this control's root element.
    function onPointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target as Node | null
      if (!target || !rootRef.current?.contains(target)) {
        setOpen(false)
      }
    }
    // Escape closes the popover without submitting the surrounding artwork form.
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

  // Case-insensitive membership check against the current onChange selection.
  function isChecked(option: string): boolean {
    const key = option.toLowerCase()
    return selected.some((s) => s.toLowerCase() === key)
  }

  // Checkbox or radio click. Parent onChange fires immediately, no separate save step.
  function toggle(option: string) {
    if (disabled) return
    setAddError(undefined)
    const key = option.toLowerCase()
    if (isChecked(option)) {
      onChange(selected.filter((s) => s.toLowerCase() !== key))
      return
    }
    const nextLabel = titleCaseTaxonomy(option)
    // Single-select replaces the current choice instead of blocking.
    if (atMax && max === 1) {
      onChange([nextLabel])
      return
    }
    if (atMax) {
      setAddError(`Choose at most ${max}.`)
      return
    }
    onChange([...selected, nextLabel])
  }

  // Chip x button or Backspace-on-empty-draft removal.
  function removeTag(option: string) {
    if (disabled) return
    const key = option.toLowerCase()
    onChange(selected.filter((s) => s.toLowerCase() !== key))
    setAddError(undefined)
  }

  // Validates then adds the typed draft as a brand new tag. Catalog is not saved here.
  // New names only live in local form state until the parent form's own save runs.
  function addDraft() {
    if (disabled || !allowCreate) return
    const nameError = validateTaxonomyName(draft, label)
    if (nameError) {
      setAddError(nameError)
      setOpen(true)
      return
    }
    // Shape the value to match what the API and DB expect.
    const normalized = titleCaseTaxonomy(draft)
    if (isChecked(normalized)) {
      setAddError('That tag is already selected.')
      return
    }
    if (atMax && max === 1) {
      onChange([normalized])
      setDraft('')
      setAddError(undefined)
      setOpen(true)
      inputRef.current?.focus()
      return
    }
    if (atMax) {
      setAddError(`Choose at most ${max}.`)
      return
    }
    onChange([...selected, normalized])
    setDraft('')
    setAddError(undefined)
    setOpen(true)
    inputRef.current?.focus()
  }

  // Enter either adds the typed draft when creation is allowed, or selects the first filtered match for a fixed catalog.
  function onDraftKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!allowCreate) {
        // Prefer the first filtered match for fixed catalogs.
        const match = filtered[0]
        if (match) toggle(match)
        return
      }
      if (canAddDraft || draft.trim()) addDraft()
    } else if (event.key === 'Backspace' && !draft && selected.length > 0) {
      removeTag(selected[selected.length - 1]!)
    }
  }

  // Placeholder swaps to a running count once at least one tag is picked, and mentions Add only when allowCreate is true.
  const placeholder =
    selected.length === 0
      ? allowCreate
        ? `Search or add ${label.toLowerCase()}…`
        : `Search ${label.toLowerCase()}…`
      : atMax
        ? `${selected.length} of ${max} selected`
        : allowCreate
          ? 'Search or add…'
          : 'Search…'

  return (
    <div
      ref={rootRef}
      className={`form-field taxonomy-picker${open ? ' taxonomy-picker--open' : ''}`}
    >
      <label htmlFor={fieldId} className="form-field__label">
        {label}
        {required ? (
          <span className="form-field__required" aria-hidden>
            *
          </span>
        ) : null}
      </label>
      <p
        id={hintId}
        className={hint ? 'form-field__hint' : 'form-field__hint form-field__hint--spacer'}
        aria-hidden={hint ? undefined : true}
      >
        {hint ?? '\u00a0'}
      </p>

      <div className="form-field__control taxonomy-picker__control">
        <div
          className={`taxonomy-picker__field field-control${
            showError ? ' field-control--invalid' : ''
          }${disabled ? ' taxonomy-picker__field--disabled' : ''}`}
          onMouseDown={(event) => {
            // Keep focus on the input when clicking chips or the field chrome.
            if (event.target === event.currentTarget) {
              event.preventDefault()
              inputRef.current?.focus()
            }
          }}
        >
          {selected.map((tag) => (
            <button
              key={tag.toLowerCase()}
              type="button"
              className="taxonomy-picker__chip"
              disabled={disabled}
              aria-label={`Remove ${tag}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => removeTag(tag)}
            >
              <span>{tag}</span>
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
            name={name}
            value={draft}
            maxLength={TAXONOMY_MAX_NAME_LENGTH}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete="off"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-invalid={showError ? true : undefined}
            aria-describedby={describedBy}
            aria-required={required || undefined}
            onFocus={() => {
              if (!disabled) setOpen(true)
            }}
            onChange={(e) => {
              setDraft(e.target.value)
              setAddError(undefined)
              setOpen(true)
            }}
            onKeyDown={onDraftKeyDown}
          />
        </div>

        {open && !disabled ? (
          <div
            id={listboxId}
            className="taxonomy-picker__popover"
            role="listbox"
            aria-label={`${label} options`}
            onMouseDown={(event) => {
              // Prevent input blur when clicking inside the popout.
              event.preventDefault()
            }}
          >
            <ul className="taxonomy-picker__list" role="presentation">
              {filtered.length === 0 && !canAddDraft ? (
                <li className="taxonomy-picker__empty">
                  {list.length === 0
                    ? allowCreate
                      ? 'No tags yet. Type a name and press Add.'
                      : 'No options available.'
                    : allowCreate
                      ? 'No matches. Type a new name and press Add.'
                      : 'No matches.'}
                </li>
              ) : (
                filtered.map((option) => {
                  const checked = isChecked(option)
                  const optionId = `${fieldId}-${option.toLowerCase().replace(/\s+/g, '-')}`
                  return (
                    <li key={option.toLowerCase()} role="option" aria-selected={checked}>
                      <label className="taxonomy-picker__option" htmlFor={optionId}>
                        <input
                          id={optionId}
                          className="taxonomy-picker__checkbox"
                          type={max === 1 ? 'radio' : 'checkbox'}
                          name={max === 1 ? `${fieldId}-choice` : undefined}
                          checked={checked}
                          disabled={disabled || (!checked && atMax && max > 1)}
                          onChange={() => toggle(option)}
                        />
                        <span>{option}</span>
                      </label>
                    </li>
                  )
                })
              )}
            </ul>

            <div className="taxonomy-picker__popover-footer">
              <p className="taxonomy-picker__count" aria-live="polite">
                {selected.length} of {max} selected
              </p>
              {allowCreate ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="taxonomy-picker__add-btn"
                  disabled={disabled || (atMax && max > 1) || !draft.trim()}
                  onClick={() => addDraft()}
                >
                  {canAddDraft ? `Add “${draftNormalized}”` : 'Add'}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        {showError ? (
          <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            {showError}
          </p>
        ) : null}
      </div>
    </div>
  )
}
