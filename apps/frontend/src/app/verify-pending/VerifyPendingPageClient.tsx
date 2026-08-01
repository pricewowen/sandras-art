'use client'

/**
 * Client boundary for /verify-pending.
 * Reads ?email= then hands it to AuthStandalonePage verify-pending mode.
 * Resend calls go through that form into api.ts, then auth-service. No JWT yet.
 * Cookie and session start only after /verify-email (POST /api/auth/verify-email).
 */
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { useSearchParams } from 'next/navigation'

export default function VerifyPendingPageClient() {
  const searchParams = useSearchParams()
  // Email set by SignInForm when login fails with "verify your email".
  const email = searchParams.get('email')?.trim() ?? ''
  // pendingEmail pre-fills the resend field so the user does not retype.
  return <AuthStandalonePage mode="verify-pending" pendingEmail={email} />
}
