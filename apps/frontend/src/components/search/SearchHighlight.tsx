interface SearchHighlightProps {
  text: string
  query?: string
  terms?: string[]
}

function uniqueTerms(query: string | undefined, terms: string[] | undefined): string[] {
  const combined = [...(terms ?? []), query?.trim() ?? ''].filter(Boolean)
  const seen = new Set<string>()
  const unique: string[] = []

  for (const term of combined) {
    const key = term.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    unique.push(term)
  }

  return unique.sort((a, b) => b.length - a.length)
}

export default function SearchHighlight({ text, query, terms }: SearchHighlightProps) {
  const highlights = uniqueTerms(query, terms)
  if (highlights.length === 0) return <>{text}</>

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
