import type { Metadata } from 'next'

// Document title only. Page content is the client dashboard below.
// Pass-through layout. Dashboard page owns the parallel BFF loads.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN before this segment.
export const metadata: Metadata = {
  title: 'Dashboard',
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra AuthGate here. Children are the dashboard client page.
  return children
}
