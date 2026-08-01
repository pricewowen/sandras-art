import type { Metadata } from 'next'

// Document title for the signed-in customer commission list under /account/commissions.
export const metadata: Metadata = {
  title: 'Commission requests',
}

/**
 * Passthrough layout under the account AuthGate.
 * List page owns getMyCommissions load (HttpOnly cookie via BFF), desk filters, and row links to detail.
 */
export default function AccountCommissionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Parent account/layout.tsx already redirected unauthenticated visitors to /sign-in.
  return children
}
