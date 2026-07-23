// Turn a numeric shop price into a CAD label for cards and detail sidebars.
export function formatPrice(price: number): string {
  const amount = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    currencyDisplay: 'narrowSymbol',
    maximumFractionDigits: 0,
  }).format(price)
  // Append CAD so currency is explicit even with narrow symbol display.
  return `${amount} CAD`
}
