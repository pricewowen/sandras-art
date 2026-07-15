'use client'

import { useEffect, useId, useRef, useState } from 'react'

export type BrowseMultiFilterOption = {
  value: string
  label: string
}

type BrowseMultiFilterProps = {
  label: string
  options: BrowseMultiFilterOption[]
  values: string[]
  onChange: (values: string[]) => void
  disabled?: boolean
}

function toggleValue(values: string[], value: string): string[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value]
}

export default function BrowseMultiFilter({
  label,
  options,
  values,
  onChange,
  disabled = false,
}: BrowseMultiFilterProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const active = values.length > 0

  const summary =
    values.length === 0
      ? 'All'
      : values.length === 1
        ? (options.find((option) => option.value === values[0])?.label ?? values[0])
        : `${values.length} selected`

  useEffect(() => {
    if (!open) return

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])

  return (
    <div
      ref={rootRef}
      className={[
        'admin-index-filter',
        'browse-multi-filter',
        active ? 'admin-index-filter--active' : '',
        open ? 'browse-multi-filter--open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="admin-index-filter__key">{label}</span>
      <button
        type="button"
        className="browse-multi-filter__trigger"
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="browse-multi-filter__value">{summary}</span>
      </button>

      {open ? (
        <ul
          id={menuId}
          className="browse-multi-filter__menu browse-sidebar__options"
          role="listbox"
          aria-label={label}
          aria-multiselectable="true"
        >
          {options.map((option) => {
            const checked = values.includes(option.value)
            return (
              <li key={option.value} role="option" aria-selected={checked}>
                <label className="browse-sidebar__option">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onChange(toggleValue(values, option.value))}
                  />
                  <span>{option.label}</span>
                </label>
              </li>
            )
          })}
        </ul>
      ) : null}
    </div>
  )
}
