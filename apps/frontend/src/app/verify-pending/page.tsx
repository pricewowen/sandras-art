import type { Metadata } from 'next'
import { Suspense } from 'react'
import VerifyPendingPageClient from './VerifyPendingPageClient'

// Metadata for /verify-pending. Resend flow is in VerifyPendingForm (no JWT).
export const metadata: Metadata = {
  title: 'Verify email',
  description: 'Check your inbox to verify your email and activate your account.',
  robots: { index: false, follow: false },
}

// Server page wraps client component that reads ?email= from failed sign-in redirect.
export default function VerifyPendingPage() {
  return (
    <Suspense fallback={null}>
      <VerifyPendingPageClient />
    </Suspense>
  )
}
