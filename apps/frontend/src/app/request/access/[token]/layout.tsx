import type { Metadata } from 'next'

/**
 * Layout for guest commission track/pay links from email.
 * Sets the document title only. Token load, offer pay, and Stripe live in page.tsx.
 */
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
  return children
}
