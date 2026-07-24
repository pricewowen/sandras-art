// CAD shop / order price labels. Always show cents (e.g. CA$999.99).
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
