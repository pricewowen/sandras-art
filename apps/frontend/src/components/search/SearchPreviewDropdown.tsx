'use client'

// Header search preview listbox with result rows and browse-all footer links.
// Preview rows come from client search. View-all links write the same q into catalog URL filters.
// Full browse pages then loadBrowseSeed (one page + facets). Later filter tweaks use soft replaceState.
import SearchHighlight from '@/components/search/SearchHighlight'
import SearchResultRow from '@/components/search/SearchResultRow'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import { browseHrefFromQuery } from '@/lib/browse/browseQuery'
import type { SearchResults } from '@/lib/search/types'
import Link from 'next/link'

interface SearchPreviewDropdownProps {
  id: string
  query: string
  // Preview slice from useSiteSearch. Catalog hook fills this while typing.
  results: SearchResults
  loading: boolean
  hasActiveSearch: boolean
  // Closes mobile header search chrome after a click.
  onNavigate?: () => void
  // Clears the header search field after a result or view-all click.
  onSelect?: () => void
}

/**
 * Combobox listbox under the header search field.
 * Shows idle tips, loading, empty, or preview rows, then shop and portfolio view-all links.
 * Those links become catalog URL filters (q=) and load a server-paginated browse page.
 */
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
  // Footer links reuse the same q term as catalog URL filters on full browse pages.
  const viewAllShopHref = browseHrefFromQuery(trimmed, 'shop')
  const viewAllPortfolioHref = browseHrefFromQuery(trimmed, 'portfolio')

  // Clears the field and notifies header chrome after a result click.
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
        loading && results.preview.length === 0 ? (
          <p className="header-search__dropdown-status">Searching…</p>
        ) : results.preview.length === 0 ? (
          // Empty state when the catalog hook returns no preview matches.
          <p className="header-search__dropdown-status">
            No matches. Try different words or browse with filters.
          </p>
        ) : (
          <ul className="header-search__results">
            {results.preview.map((result) => (
              <li key={result.id}>
                {/* Direct detail href. Shop Available pieces can continue to purchase from detail. */}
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
        // Idle helper copy before the visitor types a query.
        <div className="header-search__dropdown-guide">
          <p className="header-search__dropdown-lead">
            Search the shop, portfolio, and site pages.
          </p>
          <p className="header-search__dropdown-hint">
            Select a result or press Enter to view all matches.
          </p>
        </div>
      )}

      {hasActiveSearch ? (
        <div className="header-search__dropdown-footer">
          {/* Opens /shop or /portfolio with the same q as a URL filter, then server pagination. */}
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
