import type { Metadata } from 'next'

// Document title only. Page content is client rendered dashboard.
// Pass-through layout. Dashboard page owns the parallel gateway loads.
// Root /admin layout already ran the JWT admin gate before this segment.
export const metadata: Metadata = {
  title: 'Dashboard',
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra gate here. Children are the dashboard client page.
  return children
}
