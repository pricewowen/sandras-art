import type { Metadata } from 'next'

// Document title for order desk list route.
// Pass-through layout. List page owns JWT getOrders and in-memory filters.
// Root /admin layout already ran the JWT admin gate before this segment.
export const metadata: Metadata = {
  title: 'Orders',
}

export default function AdminOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra gate here. Children are the orders list client page.
  return children
}
