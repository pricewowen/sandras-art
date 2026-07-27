'use client'

// Client boundary: passes email query param into AuthStandalonePage verify-pending mode.
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { useSearchParams } from 'next/navigation'

export default function VerifyPendingPageClient() {
  const searchParams = useSearchParams()
  // Email set by SignInForm when login fails with "verify your email".
  const email = searchParams.get('email')?.trim() ?? ''
  return <AuthStandalonePage mode="verify-pending" pendingEmail={email} />
}
