import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'

// Desk account settings reuse shared profile view with admin framing copy.
// Data hop: AccountSettingsView then browser /api/v1 BFF then auth-service with the HttpOnly JWT.
// Profile name saved here is required later on order status and commission offer PATCHes.
// AuthGate already required ADMIN. This page does not clear session on its own.
export const metadata: Metadata = {
  title: 'Account settings',
  description: 'Manage your desk profile, email, and password.',
  robots: { index: false, follow: false },
}

export default function AdminAccountSettingsPage() {
  // Profile and password updates use the BFF with the current admin JWT cookie.
  // withPageFrame false because AdminShell already wraps the desk chrome.
  return (
    <AccountSettingsView
      eyebrow="Desk profile"
      lede="Manage your desk profile, email, and password."
      withPageFrame={false}
    />
  )
}
