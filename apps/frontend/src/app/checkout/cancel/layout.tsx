import type { Metadata } from 'next'

/**
 * Layout for Stripe cancel return at /checkout/cancel.
 * Sets the document title only. Result UI and query-string artwork id live in page.tsx.
 */
export const metadata: Metadata = {
  title: 'Checkout cancelled',
}

// Passthrough layout. Cancel page owns the result UI and query-string artwork id.
export default function CheckoutCancelLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public route. No auth gate. Stripe sends the browser here when checkout is abandoned.
  return children
}
