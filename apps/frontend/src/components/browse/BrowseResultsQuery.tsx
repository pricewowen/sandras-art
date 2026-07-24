'use client'

// Formats sidebar search terms for the results range line (same style, · separator).
export function formatResultsQuerySuffix(queries: readonly string[]): string {
  const terms = queries.map((q) => q.trim()).filter(Boolean)
  if (terms.length === 0) return ''
  return ` · Results for ${terms.map((query) => `"${query}"`).join(', ')}`
}
