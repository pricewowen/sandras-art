import type { Metadata } from 'next'

// Document title for order desk list route.
// Pass-through layout. List page owns JWT getOrders and filters.
export const metadata: Metadata = {
  title: 'Orders',
}

export default function AdminOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
