import type { Metadata } from 'next'

import StudioSettingsView from '@/components/admin/StudioSettingsView'

// Desk Studio settings. OpenRouter and Instagram keys for ADMIN and SUPER_ADMIN.
export const metadata: Metadata = {
  title: 'Studio settings',
  description: 'Manage AI and Instagram keys for the studio desk.',
  robots: { index: false, follow: false },
}

export default function AdminStudioSettingsPage() {
  return <StudioSettingsView />
}
