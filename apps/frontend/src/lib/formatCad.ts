/** Format a CAD offer amount with optional cents (0–2 fraction digits). */
export function formatOfferCad(amount: number): string {
  const label = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
  return `${label} CAD`
}
