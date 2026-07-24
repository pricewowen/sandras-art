import type { Metadata } from 'next'

// Document title for desk account settings route.
// Pass-through layout. Page supplies AccountSettingsView.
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
