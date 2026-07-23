interface SearchHighlightProps {
  text: string
  query?: string
}

// Returns a single trimmed query term or an empty list when there is nothing to highlight.
function uniqueTerms(query: string | undefined): string[] {
  const term = query?.trim()
  return term ? [term] : []
}

// Query terms split the string so matching pieces render as mark spans.
export default function SearchHighlight({ text, query }: SearchHighlightProps) {
  const highlights = uniqueTerms(query)
  if (highlights.length === 0) return <>{text}</>

  // Case-insensitive alternation wraps each matched slice in SearchHighlight CSS.
  const pattern = new RegExp(
    `(${highlights.map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
    'gi',
  )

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
