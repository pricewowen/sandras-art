import type { Metadata } from 'next'

// Document title for commission desk list route.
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
