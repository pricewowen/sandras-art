import type { Metadata } from 'next'

import StudioSettingsView from '@/components/admin/StudioSettingsView'

// Desk Studio settings. OpenRouter and Instagram keys for ADMIN and SUPER_ADMIN.
// Root admin layout already gates JWT. This page does not add a second role check.
// Data hop: StudioSettingsView then auth or settings gateway with the current admin JWT.
export const metadata: Metadata = {
  title: 'Studio settings',
  description: 'Manage AI and Instagram keys for the studio desk.',
  robots: { index: false, follow: false },
}

export default function AdminStudioSettingsPage() {
  // Thin server shell. Client view owns load and save of studio secrets.
  return <StudioSettingsView />
}
