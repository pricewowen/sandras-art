import type { Metadata } from 'next'

import AdminUsersGate from './AdminUsersGate'

// Document title for the users desk.
// Customers are visible to any admin. Staff create and edit stay behind SUPER_ADMIN.
export const metadata: Metadata = {
  title: 'Users',
}

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Nested AdminUsersGate checks JWT admin role before list or detail pages mount.
  // Staff routes add AdminUsersStaffGate on top of this layout gate.
  return <AdminUsersGate>{children}</AdminUsersGate>
}
