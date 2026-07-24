import type { Metadata } from 'next'

// Document title only. Page content is client rendered dashboard.
// Pass-through layout. Dashboard page owns the parallel gateway loads.
export const metadata: Metadata = {
  title: 'Dashboard',
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
