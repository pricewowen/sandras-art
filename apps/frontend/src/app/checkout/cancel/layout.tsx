import type { Metadata } from 'next'

// Document title when the customer leaves Stripe Checkout without paying.
export const metadata: Metadata = {
  title: 'Checkout cancelled',
}

// Passthrough layout. Cancel page owns the result UI and query-string artwork id.
export default function CheckoutCancelLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
