'use client'

import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { useSearchParams } from 'next/navigation'

export default function VerifyPendingPageClient() {
  const searchParams = useSearchParams()
  const email = searchParams.get('email')?.trim() ?? ''
  return <AuthStandalonePage mode="verify-pending" pendingEmail={email} />
}
