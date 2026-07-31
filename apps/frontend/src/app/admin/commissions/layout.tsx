import type { Metadata } from 'next'

// Document title for commission desk list route.
// Pass-through layout. List page owns JWT getCommissions via BFF and in-memory filters.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN before this segment.
export const metadata: Metadata = {
  title: 'Commission requests',
}

export default function AdminCommissionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra AuthGate here. Children are the commissions list client page.
  return children
}
