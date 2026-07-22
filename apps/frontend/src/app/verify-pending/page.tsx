import type { Metadata } from 'next'
import { Suspense } from 'react'
import VerifyPendingPageClient from './VerifyPendingPageClient'

export const metadata: Metadata = {
  title: 'Verify email',
  description: 'Verify your Sandra Armstrong account email.',
  robots: { index: false, follow: false },
}

export default function VerifyPendingPage() {
  return (
    <Suspense fallback={null}>
      <VerifyPendingPageClient />
    </Suspense>
  )
}
