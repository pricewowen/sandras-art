import type { Metadata } from 'next'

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
