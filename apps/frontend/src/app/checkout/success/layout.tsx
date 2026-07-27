import type { Metadata } from 'next'

/**
 * Layout for Stripe success return at /checkout/success.
 * Sets the document title only. Confirming copy and order link live in page.tsx.
 */
export const metadata: Metadata = {
  title: 'Payment successful',
}

// Passthrough layout. Success page owns the confirming copy and order link.
export default function CheckoutSuccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Public route. No auth gate. Paid status is set by the Stripe webhook, not this layout.
  return children
}
