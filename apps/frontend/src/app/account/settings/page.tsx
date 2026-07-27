import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

export const metadata: Metadata = {
  title: 'Account settings',
}

// Settings live on /account. Keep the old /account/settings URL working.
export default function AccountSettingsRedirectPage() {
  // Hard redirect. Client never mounts a settings form at this path.
  redirect('/account')
}
