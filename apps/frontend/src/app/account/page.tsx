import type { Metadata } from 'next'

import AccountSettingsView from '@/components/account/AccountSettingsView'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Customer account settings at /account.
 * Data hop: AccountSettingsView then HttpOnly cookie via BFF then getAuthMe and profile PATCH APIs in api.ts.
 * Browser never attaches a Bearer header. Nested under account/layout.tsx so unauthenticated visitors redirect to /sign-in.
 * CUSTOMER role only. Admin accounts use /admin/account instead.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Account settings',
  description: 'Manage your profile, email, password, orders, and commission requests.',
  path: '/account',
  noIndex: true,
})

export default function AccountPage() {
  // Default withPageFrame wraps the forms in the light home band and container.
  return (
    <AccountSettingsView lede="Manage your profile, email, and password." />
  )
}
