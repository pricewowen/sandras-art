import type { Metadata } from 'next'

// Document title for the users desk.
// Pass-through layout only. AdminUsersGate was removed, so role checks live in middleware.ts.
// Any ADMIN JWT can open /admin/users and /admin/users/customer/[id].
// Staff create and edit (/admin/users/new, /admin/users/admin/[id]) are SUPER_ADMIN-only in middleware.
// Root AuthGate still only requires ADMIN or SUPER_ADMIN. It does not enforce SUPER_ADMIN alone.
export const metadata: Metadata = {
  title: 'Users',
}

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No client gate wrapper. middleware reads the jwt cookie before these pages render.
  return children
}
