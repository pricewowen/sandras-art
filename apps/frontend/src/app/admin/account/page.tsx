import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

// Desk account settings reuse shared profile view with admin framing copy.
// Data hop: AccountSettingsView then auth gateway update with current admin JWT.
export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your desk profile, email, and password.',
  robots: { index: false, follow: false },
}

export default function AdminAccountSettingsPage() {
  // Profile and password updates use auth gateway with current admin JWT.
  return (
    <AccountSettingsView
      eyebrow="Desk profile"
      lede="Manage your desk profile, email, and password."
      withPageFrame={false}
    />
  )
}
