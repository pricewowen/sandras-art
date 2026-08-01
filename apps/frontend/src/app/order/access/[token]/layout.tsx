import type { Metadata } from 'next'

// Layout for guest shop order status links from email.
// Sets the document title only. Token load and cards live in page.tsx.
// Access control is the opaque path token, not a JWT session.
export const metadata: Metadata = {
  title: 'Order',
}

// Passthrough layout. Page owns getGuestOrderByToken and read-only fulfillment cards.
export default function GuestOrderAccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No JWT gate here. The opaque path token is the only access control.
  // Paid status was set earlier by the Stripe webhook on order-service.
  return children
}
