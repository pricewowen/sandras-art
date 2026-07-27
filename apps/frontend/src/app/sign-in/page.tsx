import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

/**
 * Dedicated /sign-in route.
 * Form then validation then login (api.ts) then JWT cookie then role redirect.
 * Unverified accounts are sent to /verify-pending with ?email=.
 */
export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage commissions, orders, and account settings.',
  robots: { index: false, follow: false },
}

// AuthStandalonePage mounts SignInForm. No data fetch in this page file.
export default function SignInPage() {
  return <AuthStandalonePage mode="sign-in" />
}
