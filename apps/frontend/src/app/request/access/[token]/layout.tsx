import type { Metadata } from 'next'

// Layout for guest commission track/pay links from email.
// Sets the document title only. Token load, offer pay, and Stripe live in page.tsx.
// Access control is the opaque path token, not a JWT session.
export const metadata: Metadata = {
  title: 'Request',
}

// Passthrough layout. Page owns getGuestCommissionByToken and checkoutGuestCommission.
export default function GuestRequestAccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No JWT gate here. The opaque path token is the only access control.
  // Stripe success or cancel return URLs are separate public /checkout routes.
  return children
}
