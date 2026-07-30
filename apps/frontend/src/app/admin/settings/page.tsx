import type { Metadata } from 'next'

import StudioSettingsView from '@/components/admin/StudioSettingsView'

// Desk Studio settings. OpenRouter and Instagram keys for SUPER_ADMIN only.
// Middleware and auth-service both reject ADMIN. Root AuthGate still only requires any staff JWT.
// Data hop: StudioSettingsView then browser /api/v1 BFF then auth or settings with the super-admin JWT.
// Soft-fail vs clear session for key loads lives inside StudioSettingsView, not this shell.
export const metadata: Metadata = {
  title: 'Studio settings',
  description: 'Manage AI and Instagram keys for the studio desk.',
  robots: { index: false, follow: false },
}

export default function AdminStudioSettingsPage() {
  // Thin server shell. Client view owns load and save of studio secrets via the BFF.
  return <StudioSettingsView />
}
