import type { Metadata } from 'next'

// Document title for guest commission track/pay links from email.
export const metadata: Metadata = {
  title: 'Request',
}

// Passthrough layout. Page owns getGuestCommissionByToken and checkoutGuestCommission.
export default function GuestRequestAccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
