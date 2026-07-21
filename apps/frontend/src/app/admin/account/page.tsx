import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your Sandra Armstrong admin account settings.',
  robots: { index: false, follow: false },
}

export default function AdminAccountSettingsPage() {
  return (
    <AccountSettingsView
      eyebrow="Studio desk"
      lede="Edit your name, phone, and password. Email stays for sign-in."
      withPageFrame={false}
    />
  )
}
