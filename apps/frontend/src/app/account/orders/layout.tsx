import type { Metadata } from 'next'

// Document title for the signed-in customer shop order list under /account/orders.
export const metadata: Metadata = {
  title: 'Orders',
}

/**
 * Passthrough layout under the account JWT gate.
 * List page owns getMyOrders load, desk filters, and row links to detail.
 */
export default function AccountOrdersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Parent account/layout.tsx already redirected unauthenticated visitors to /sign-in.
  return children
}
