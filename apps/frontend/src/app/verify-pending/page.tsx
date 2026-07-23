import type { Metadata } from 'next'
import { Suspense } from 'react'
import VerifyPendingPageClient from './VerifyPendingPageClient'

export const metadata: Metadata = {
  title: 'Verify email',
  description: 'Check your inbox to verify your email and activate your account.',
  robots: { index: false, follow: false },
}

export default function VerifyPendingPage() {
  return (
    <Suspense fallback={null}>
      <VerifyPendingPageClient />
    </Suspense>
  )
}
