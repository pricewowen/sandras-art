export function formatPrice(price: number): string {
  // Number from API → CAD label for shop cards and detail sidebars.
  const amount = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(price)
  return `${amount} CAD`
}
