import type { Metadata } from 'next'

// Document title for order desk list route.
// Pass-through layout. List page owns JWT getOrders via BFF and in-memory filters.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN before this segment.
export const metadata: Metadata = {
  title: 'Orders',
}

export default function AdminOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra AuthGate here. Children are the orders list client page.
  return children
}
