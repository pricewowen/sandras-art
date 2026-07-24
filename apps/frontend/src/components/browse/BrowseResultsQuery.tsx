'use client'

// Shared “Results for …” line above catalog/desk range toolbars.
export default function BrowseResultsQuery({
  queries,
}: {
  queries: readonly string[]
}) {
  const terms = queries.map((q) => q.trim()).filter(Boolean)
  if (terms.length === 0) return null

  return (
    <p className="browse-results__query">
      Results for {terms.map((query) => `"${query}"`).join(', ')}
    </p>
  )
}
