export function formatPrice(price: number): string {
  const amount = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(price)
  return `${amount} CAD`
}
