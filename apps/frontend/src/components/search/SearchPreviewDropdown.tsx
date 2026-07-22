'use client'

import SearchHighlight from '@/components/search/SearchHighlight'
import SearchResultRow from '@/components/search/SearchResultRow'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { browseHrefFromQuery } from '@/lib/browse/browseQuery'
import type { SearchResults } from '@/lib/search/types'
import Link from 'next/link'

interface SearchPreviewDropdownProps {
  id: string
  query: string
  results: SearchResults
  loading: boolean
  hasActiveSearch: boolean
  onNavigate?: () => void
  onSelect?: () => void
}

export default function SearchPreviewDropdown({
  id,
  query,
  results,
  loading,
  hasActiveSearch,
  onNavigate,
  onSelect,
}: SearchPreviewDropdownProps) {
  const trimmed = query.trim()
  const viewAllShopHref = browseHrefFromQuery(trimmed, 'shop')
  const viewAllPortfolioHref = browseHrefFromQuery(trimmed, 'portfolio')

  function handleSelect() {
    onSelect?.()
    onNavigate?.()
  }

  return (
    <div
      id={id}
      className="header-search__dropdown"
      role="listbox"
      aria-label="Search suggestions"
    >
      {hasActiveSearch ? (
        loading ? (
          <p className="header-search__dropdown-status">Searching…</p>
        ) : results.preview.length === 0 ? (
          <p className="header-search__dropdown-status">
            No matches. Try another term or use filters.
          </p>
        ) : (
          <ul className="header-search__results">
            {results.preview.map((result) => (
              <li key={result.id}>
                <Link
                  href={result.href}
                  className={`header-search__result${result.sold ? ' header-search__result--sold' : ''}`}
                  role="option"
                  onClick={handleSelect}
                >
                  <span className="header-search__result-thumb">
                    <ImageWithFallback
                      src={result.image}
                      alt=""
                      fill
                      className="header-search__result-image object-cover"
                      sizes="40px"
                      aria-hidden
                    />
                  </span>
                  <span className="header-search__result-copy">
                    <SearchResultRow result={result} query={trimmed} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : (
        <div className="header-search__dropdown-guide">
          <p className="header-search__dropdown-lead">
            Search artwork, commissions, and pages.
          </p>
          <p className="header-search__dropdown-hint">
            Pick a result or press Enter to browse matches.
          </p>
        </div>
      )}

      {hasActiveSearch ? (
        <div className="header-search__dropdown-footer">
          <Link
            href={viewAllShopHref}
            className="header-search__view-all"
            onClick={handleSelect}
          >
            View all in shop
            <span className="header-search__view-all-term">
              <SearchHighlight text={trimmed} query={trimmed} />
            </span>
            <span className="header-search__view-all-chevron" aria-hidden>
              ›
            </span>
          </Link>
          <Link
            href={viewAllPortfolioHref}
            className="header-search__view-all"
            onClick={handleSelect}
          >
            View all in portfolio
            <span className="header-search__view-all-term">
              <SearchHighlight text={trimmed} query={trimmed} />
            </span>
            <span className="header-search__view-all-chevron" aria-hidden>
              ›
            </span>
          </Link>
        </div>
      ) : null}
    </div>
  )
}
