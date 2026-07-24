import type { Metadata } from 'next'

// Document title after Stripe redirects back from a completed Checkout session.
export const metadata: Metadata = {
  title: 'Payment successful',
}

// Passthrough layout. Success page owns the confirming copy and order link.
export default function CheckoutSuccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
