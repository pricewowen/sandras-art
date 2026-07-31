// CAD shop / order price labels. Always show cents (e.g. CA$999.99).
// price is the numeric CAD amount from artwork-service or order-service.
export function formatPrice(price: number): string {
  // en-CA grouping with two fraction digits, then the CA$ prefix.
  const amount = new Intl.NumberFormat('en-CA', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price)
  return `CA$${amount}`
}

/** Whole-dollar CAD label for filter / budget sliders (no cents). */
export function formatPriceWhole(price: number): string {
  // Drop cents so dual-thumb slider labels stay short.
  const amount = new Intl.NumberFormat('en-CA', {
    maximumFractionDigits: 0,
  }).format(price)
  return `CA$${amount}`
}

/**
 * Display helper for stored budget_range strings.
 * Older seeds used bare `$800 - $1,200`. Normalize to CA$ without doubling.
 */
export function formatBudgetRangeLabel(value: string | null | undefined): string {
  const raw = value?.trim() ?? ''
  if (!raw) return ''
  // Protect existing CA$ tokens, then prefix every remaining $.
  // Null placeholder keeps original CA$ from becoming CA$CA$.
  return raw
    .replace(/CA\$/g, '\u0000')
    .replace(/\$/g, 'CA$')
    .replace(/\u0000/g, 'CA$')
}
