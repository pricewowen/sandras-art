import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

// Customer account settings page. Profile loads and saves via AccountSettingsView APIs.
export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your profile, email, password, orders, and commission requests.',
  // Account pages stay out of search indexes.
  robots: { index: false, follow: false },
}

export default function AccountPage() {
  // Default withPageFrame wraps the forms in the light home band and container.
  return (
    <AccountSettingsView lede="Manage your profile, email, and password." />
  )
}
