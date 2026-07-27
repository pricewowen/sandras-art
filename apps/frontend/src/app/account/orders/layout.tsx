import type { Metadata } from 'next'

// Document title for the signed-in customer shop order list under /account/orders.
export const metadata: Metadata = {
  title: 'Orders',
}

// Passthrough layout. List page owns getMyOrders load and desk filters.
export default function AccountOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
