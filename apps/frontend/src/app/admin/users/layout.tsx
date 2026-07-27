import type { Metadata } from 'next'

import AdminUsersGate from './AdminUsersGate'

// Document title for the users desk (customers for all admins; staff for SUPER).
export const metadata: Metadata = {
  title: 'Users',
}

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <AdminUsersGate>{children}</AdminUsersGate>
}