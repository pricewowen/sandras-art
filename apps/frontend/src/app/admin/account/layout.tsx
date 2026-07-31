import type { Metadata } from 'next'

// Document title for desk account settings route.
// Pass-through layout. Page supplies AccountSettingsView with admin framing copy.
// Root /admin layout already ran middleware plus AuthGate require=ADMIN before this segment.
export const metadata: Metadata = {
  title: 'Account settings',
}

export default function AdminAccountLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // No extra AuthGate here. Children are the account settings page.
  return children
}
