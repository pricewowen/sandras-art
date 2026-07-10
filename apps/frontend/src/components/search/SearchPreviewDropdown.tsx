'use client'

import SearchHighlight from '@/components/search/SearchHighlight'
import SearchResultRow from '@/components/search/SearchResultRow'
import { browseHrefFromQuery } from '@/lib/browse/browseQuery'
import type { SearchResults } from '@/lib/search/types'
import Image from 'next/image'
import Link from 'next/link'

interface SearchPreviewDropdownProps {
  id: string
  query: string
  results: SearchResults
  loading: boolean
  hasActiveSearch: boolean
  onNavigate?: () => void
  onResultSelect?: () => void
  onViewAll?: () => void
}

export default function SearchPreviewDropdown({
  id,
  query,
  results,
  loading,
  hasActiveSearch,
  onNavigate,
  onResultSelect,
  onViewAll,
}: SearchPreviewDropdownProps) {
  const trimmed = query.trim()
  const viewAllHref = browseHrefFromQuery(trimmed)

  return (
    <div
      id={id}
      className="header-search__dropdown"
      role="listbox"
      aria-label="Search suggestions"
    >
      {hasActiveSearch ? (
        loading ? (
          <p className="header-search__dropdown-status">Finding matching pieces…</p>
        ) : results.preview.length === 0 ? (
          <p className="header-search__dropdown-status">
            No results found. Try another word, or browse with filters.
          </p>
        ) : (
          <ul className="header-search__results">
            {results.preview.map((result) => (
              <li key={result.id}>
                <Link
                  href={result.href}
                  className="header-search__result"
                  role="option"
                  onClick={() => {
                    onResultSelect?.()
                    onNavigate?.()
                  }}
                >
                  <span className="header-search__result-thumb">
                    {result.image ? (
                      <Image
                        src={result.image}
                        alt=""
                        width={40}
                        height={40}
                        className="header-search__result-image"
                        aria-hidden
                        unoptimized={result.image.startsWith('/')}
                      />
                    ) : (
                      <span className="header-search__result-placeholder" aria-hidden />
                    )}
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
            Find artwork, commissions, and site pages.
          </p>
          <p className="header-search__dropdown-hint">
            Select a result, or press Enter to browse matching pieces.
          </p>
        </div>
      )}

      {hasActiveSearch ? (
        <div className="header-search__dropdown-footer">
          <Link
            href={viewAllHref}
            className="header-search__view-all"
            onClick={() => {
              onViewAll?.()
              onNavigate?.()
            }}
          >
            See full results for{' '}
            <SearchHighlight text={trimmed} query={trimmed} />
            <span className="header-search__view-all-chevron" aria-hidden>
              ›
            </span>
          </Link>
        </div>
      ) : null}
    </div>
  )
}
