import type { Metadata } from 'next'

// Document title for commission desk list route.
// Pass-through layout. List page owns JWT getCommissions and filters.
export const metadata: Metadata = {
  title: 'Commission requests',
}

export default function AdminCommissionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
