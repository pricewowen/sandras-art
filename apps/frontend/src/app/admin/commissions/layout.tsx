import type { Metadata } from 'next'

// Document title for commission desk list route.
// Pass-through layout. List page owns JWT getCommissions and in-memory filters.
// Root /admin layout already ran the JWT admin gate before this segment.
export const metadata: Metadata = {
  title: 'Commission requests',
}

export default function AdminCommissionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra gate here. Children are the commissions list client page.
  return children
}
