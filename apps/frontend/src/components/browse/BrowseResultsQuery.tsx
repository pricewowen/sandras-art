// Formats sidebar search terms for the results range line (same style, · separator).
// Queries come from BrowseFilters after the URL or draft filter is applied in useCatalogBrowse.
// Those tokens are the same q values that artwork-service used for the current server page.
// Empty input becomes an empty string so the range line stays clean when no search is active.
// Facet chip counts stay separate. This helper only formats the q suffix for the toolbar.
export function formatResultsQuerySuffix(queries: readonly string[]): string {
  const terms = queries.map((q) => q.trim()).filter(Boolean)
  if (terms.length === 0) return ''
  // Quoted terms help readers see multi-word tokens the same way the filter matched them.
  return ` · Results for ${terms.map((query) => `"${query}"`).join(', ')}`
}
