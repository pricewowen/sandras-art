'use client'

// Header combobox search with live preview dropdown and browse handoff.
import SearchPreviewDropdown from '@/components/search/SearchPreviewDropdown'
import { browseHrefFromQuery, listingModeFromPathname } from '@/lib/browse/browseQuery'
import { useSiteSearch } from '@/lib/search/useSiteSearch'
import { usePathname, useRouter } from 'next/navigation'
import { FormEvent, useEffect, useId, useRef, useState } from 'react'
import { Placeholders } from '@/lib/copy/placeholders'

/**
 * Site header search field.
 * Live preview opens under the field. Enter hands the query to shop or portfolio browse.
 */
export default function HeaderSearch({
  id = 'header-search',
  className = '',
  // Closes mobile search chrome after a result click or Enter handoff.
  onNavigate,
  // True when the mobile header expands the search bar from the icon.
  autoFocus = false,
}: {
  id?: string
  className?: string
  onNavigate?: () => void
  autoFocus?: boolean
}) {
  const router = useRouter()
  const pathname = usePathname()
  // listboxId ties the combobox input to the preview dropdown.
  const listboxId = useId()
  const rootRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  // Typed query feeds the shared catalog hook which fills the preview dropdown.
  const { results, loading } = useSiteSearch(query)
  // Pathname decides whether Enter opens shop or portfolio browse with the same q.
  const browseMode = listingModeFromPathname(pathname)

  const trimmed = query.trim()
  const hasActiveSearch = trimmed.length > 0
  // Dropdown stays mounted while open even before the first character is typed.
  const showDropdown = open

  // autoFocus runs when mobile search expands from the header icon.
  useEffect(() => {
    if (!autoFocus) return
    inputRef.current?.focus()
    setOpen(true)
  }, [autoFocus])

  // Click outside closes the preview listbox.
  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [])

  // Empty Enter opens the current listing context. Non-empty Enter pushes ?q= then clears.
  function goToBrowse() {
    if (!trimmed) {
      router.push(browseMode === 'portfolio' ? '/portfolio' : '/shop')
    } else {
      router.push(browseHrefFromQuery(trimmed, browseMode))
    }
    setQuery('')
    setOpen(false)
    // onNavigate closes mobile search chrome after a handoff.
    onNavigate?.()
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    goToBrowse()
  }

  function clearSearch() {
    setQuery('')
    setOpen(false)
    inputRef.current?.focus()
  }

  // Result click clears the field so the preview does not linger on the next page.
  function handleSelect() {
    setQuery('')
    setOpen(false)
  }

  return (
    <form
      ref={rootRef}
      className={`header-search${showDropdown ? ' header-search--open' : ''} ${className}`.trim()}
      onSubmit={handleSubmit}
      role="search"
    >
      <label htmlFor={id} className="sr-only">
        Search shop, portfolio, and pages
      </label>

      <div className="header-search__control">
        <div className="header-search__field">
          <input
            ref={inputRef}
            id={id}
            type="search"
            className="header-search__input"
            placeholder={Placeholders.search}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            autoComplete="off"
            // combobox wiring for the preview listbox below the field
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={showDropdown ? listboxId : undefined}
            aria-autocomplete="list"
          />
        </div>

        {showDropdown ? (
          <SearchPreviewDropdown
            id={listboxId}
            query={query}
            results={results}
            loading={loading}
            hasActiveSearch={hasActiveSearch}
            onNavigate={onNavigate}
            onSelect={handleSelect}
          />
        ) : null}
      </div>

      {hasActiveSearch ? (
        <button
          type="button"
          className="header-search__clear"
          onClick={clearSearch}
          aria-label="Clear search"
        >
          ×
        </button>
      ) : (
        <span className="header-search__icon" aria-hidden="true">
          <SearchIcon />
        </span>
      )}
    </form>
  )
}

function SearchIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  )
}
