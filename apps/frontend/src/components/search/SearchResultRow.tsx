import SearchHighlight from '@/components/search/SearchHighlight'
import type { SearchResult } from '@/lib/search/types'

interface SearchResultRowProps {
  result: SearchResult
  // Highlight term. Same string later becomes catalog URL q when using view-all.
  query: string
}

/**
 * One preview row of title, specs, and summary meta.
 * Artwork hits show medium and size. Static pages show type plus optional subtitle.
 * Sold shop pieces show Sold instead of the price label.
 * Results come from HeaderSearch client search over mapped catalog plus static pages.
 */
export default function SearchResultRow({ result, query }: SearchResultRowProps) {
  // Medium or dimensions mark an artwork row so shop price and page subtitle layouts diverge.
  const isArtwork = Boolean(result.medium || result.dimensions)
  // Shop type plus artwork specs unlock price and sold badge rendering.
  const isShopArtwork = isArtwork && result.type === 'Shop'

  if (isArtwork) {
    return (
      <>
        <span className="header-search__result-name header-search__result-name--primary">
          <SearchHighlight text={result.title} query={query} />
        </span>
        {/* Spec row shows medium and dimensions for catalog artwork hits. */}
        <div className="header-search__result-specs">
          {result.medium ? (
            <span className="header-search__result-spec header-search__result-spec--truncate">
              <SearchHighlight text={result.medium} query={query} />
            </span>
          ) : null}
          {result.medium && result.dimensions ? (
            <span className="header-search__result-spec-divider" aria-hidden="true" />
          ) : null}
          {result.dimensions ? (
            <span className="header-search__result-spec header-search__result-spec--fixed">
              <SearchHighlight text={result.dimensions} query={query} />
            </span>
          ) : null}
        </div>
        <div className="header-search__result-summary">
          {/* Shop sold badge takes priority over a price label. */}
          {isShopArtwork && result.sold ? (
            <>
              <span className="header-search__result-price header-search__result-price--sold">
                Sold
              </span>
              {result.category ? (
                <span className="header-search__result-spec-divider" aria-hidden="true" />
              ) : null}
            </>
          ) : isShopArtwork && result.priceLabel ? (
            <>
              <span className="header-search__result-price header-search__result-price--shop">
                <SearchHighlight text={result.priceLabel} query={query} />
              </span>
              {result.category ? (
                <span className="header-search__result-spec-divider" aria-hidden="true" />
              ) : null}
            </>
          ) : null}
          {result.category ? (
            <span className="header-search__result-detail">
              <SearchHighlight text={result.category} query={query} />
            </span>
          ) : null}
        </div>
      </>
    )
  }

  // Static pages and other non-artwork hits show type plus optional subtitle.
  return (
    <>
      <span className="header-search__result-name header-search__result-name--primary">
        <SearchHighlight text={result.title} query={query} />
      </span>
      <div className="header-search__result-context">
        <span
          className={`header-search__result-source header-search__result-source--${result.type.toLowerCase()}`}
        >
          <SearchHighlight text={result.type} query={query} />
        </span>
        {result.subtitle ? (
          <>
            <span className="header-search__result-spec-divider" aria-hidden="true" />
            <span className="header-search__result-detail">
              <SearchHighlight text={result.subtitle} query={query} />
            </span>
          </>
        ) : null}
      </div>
    </>
  )
}
