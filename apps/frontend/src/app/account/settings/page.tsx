import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

// Document title during the brief server redirect hop.
export const metadata: Metadata = {
  title: 'Account settings',
}

/**
 * Legacy settings URL.
 * Settings forms live on /account. This path only redirects so old bookmarks still work.
 * Account layout still runs first, so unauthenticated visitors go to /sign-in via AuthGate.
 */
export default function AccountSettingsRedirectPage() {
  // Hard redirect. Client never mounts a settings form at this path.
  redirect('/account')
}
