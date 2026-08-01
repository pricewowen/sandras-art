interface SearchHighlightProps {
  text: string
  // Same trimmed query the header search field or browse q filter is using.
  query?: string
}

// Returns a single trimmed query term or an empty list when there is nothing to highlight.
function uniqueTerms(query: string | undefined): string[] {
  const term = query?.trim()
  return term ? [term] : []
}

/**
 * Splits display text so matching query slices render as mark spans.
 * Used in header search preview rows and view-all footer links.
 * Presentational only. Matching already happened in the search helper before this renders.
 * View-all links reuse this query as the catalog URL q filter on shop or portfolio.
 * That q then becomes part of loadBrowseSeed filters and later soft replaceState filter updates.
 */
export default function SearchHighlight({ text, query }: SearchHighlightProps) {
  const highlights = uniqueTerms(query)
  // No query means render the plain string with no mark wrappers.
  if (highlights.length === 0) return <>{text}</>

  // Case-insensitive alternation wraps each matched slice in SearchHighlight CSS.
  // Special regex characters in the query are escaped before building the pattern.
  const pattern = new RegExp(
    `(${highlights.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi',
  )

  // split keeps the matched pieces so they can be wrapped in mark elements.
  const parts = text.split(pattern).filter(Boolean)

  return (
    <>
      {parts.map((part, index) =>
        highlights.some((term) => part.toLowerCase() === term.toLowerCase()) ? (
          <mark key={`${part}-${index}`} className="search-highlight">
            {part}
          </mark>
        ) : (
          <span key={`${part}-${index}`}>{part}</span>
        ),
      )}
    </>
  )
}
