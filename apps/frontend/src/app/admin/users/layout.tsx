import type { Metadata } from 'next'

// Document title for the users desk.
// Customers are visible to any admin. Staff create and edit are SUPER_ADMIN-only (middleware).
export const metadata: Metadata = {
  title: 'Users',
}

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
