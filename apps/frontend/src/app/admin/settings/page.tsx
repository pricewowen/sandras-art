import type { Metadata } from 'next'

import StudioSettingsView from '@/components/admin/StudioSettingsView'

// Desk Studio settings. OpenRouter and Instagram keys for SUPER_ADMIN only.
// Middleware and auth-service both reject ADMIN. Root admin layout still gates any staff JWT.
// Data hop: StudioSettingsView then auth or settings gateway with the current super-admin JWT.
export const metadata: Metadata = {
  title: 'Studio settings',
  description: 'Manage AI and Instagram keys for the studio desk.',
  robots: { index: false, follow: false },
}

export default function AdminStudioSettingsPage() {
  // Thin server shell. Client view owns load and save of studio secrets.
  return <StudioSettingsView />
}
