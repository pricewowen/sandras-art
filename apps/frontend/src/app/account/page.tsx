import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your Sandra Armstrong account settings.',
  robots: { index: false, follow: false },
}

export default function AccountPage() {
  return (
    <AccountSettingsView lede="Edit your name and password. Email stays for sign-in." />
  )
}
