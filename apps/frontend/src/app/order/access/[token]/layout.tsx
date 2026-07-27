import type { Metadata } from 'next'

// Document title for guest shop order status links from email.
export const metadata: Metadata = {
  title: 'Order',
}

// Passthrough layout. Page owns getGuestOrderByToken and read-only fulfillment cards.
export default function GuestOrderAccessLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
