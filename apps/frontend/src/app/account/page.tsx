import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your profile, email, password, orders, and commission requests.',
  robots: { index: false, follow: false },
}

export default function AccountPage() {
  return (
    <AccountSettingsView lede="Manage your profile, email, and password." />
  )
}
