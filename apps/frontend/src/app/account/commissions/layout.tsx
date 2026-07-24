import type { Metadata } from 'next'

// Document title for the signed-in customer commission list under /account/commissions.
export const metadata: Metadata = {
  title: 'Commission requests',
}

// Passthrough layout. List page owns getMyCommissions load and desk filters.
export default function AccountCommissionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
