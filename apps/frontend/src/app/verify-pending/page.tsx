import type { Metadata } from 'next'
import { Suspense } from 'react'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'
import VerifyPendingPageClient from './VerifyPendingPageClient'

// Metadata for /verify-pending. Resend flow is in VerifyPendingForm (no JWT).
// Sign-in redirects here when auth-service says the email is not verified yet.
// Verify-email must succeed before any HttpOnly session cookie exists for this account.
export const metadata: Metadata = publicPageMetadata({
  title: 'Verify email',
  description: 'Check your inbox to verify your email and activate your account.',
  path: '/verify-pending',
  noIndex: true,
})

/**
 * Server shell for the verify-pending client form.
 * Suspense is required because the client reads ?email= via useSearchParams.
 * No AuthGate here. This page is for users who cannot get a JWT until they verify.
 */
export default function VerifyPendingPage() {
  return (
    <Suspense fallback={null}>
      <VerifyPendingPageClient />
    </Suspense>
  )
}
