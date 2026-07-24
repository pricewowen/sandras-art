import type { Metadata } from 'next'

import AdminUsersGate from './AdminUsersGate'

// Document title for the super-admin users desk route.
export const metadata: Metadata = {
  title: 'Users',
}

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Extra gate: only SUPER_ADMIN JWT may reach the users page.
  return <AdminUsersGate>{children}</AdminUsersGate>
}