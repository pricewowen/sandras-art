import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your desk profile, email, and password.',
  robots: { index: false, follow: false },
}

export default function AdminAccountSettingsPage() {
  return (
    <AccountSettingsView
      eyebrow="Desk profile"
      lede="Manage your desk profile, email, and password."
      withPageFrame={false}
    />
  )
}
