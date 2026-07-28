'use client'

// Shows a yellow AI control while settings load, when enabled, or nothing when AI is off.
// Avoids the desk popping AI buttons in after a silent settings fetch.
import { ReactNode } from 'react'

import AiAssistButton from '@/components/admin/AiAssistButton'

type AiAssistGateProps = {
  loading: boolean
  enabled: boolean
  /** Real AI control once settings say the desk may show AI help. */
  children: ReactNode
  /** Label shown on the placeholder while settings load. */
  loadingLabel?: string
}

export default function AiAssistGate({
  loading,
  enabled,
  children,
  loadingLabel = 'AI loading…',
}: AiAssistGateProps) {
  if (loading) {
    return (
      <AiAssistButton busy busyLabel={loadingLabel} disabled>
        {loadingLabel}
      </AiAssistButton>
    )
  }
  if (!enabled) {
    return null
  }
  return <>{children}</>
}
