import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Account settings',
}

export default function AdminAccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
