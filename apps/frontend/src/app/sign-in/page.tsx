import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Dedicated /sign-in route.
 * Form then validation then POST /api/auth/login then HttpOnly jwt cookie then role redirect.
 * Unverified accounts are sent to /verify-pending with ?email=.
 * ADMIN and SUPER_ADMIN land on /admin/dashboard. CUSTOMER lands on /.
 * Middleware is separate. Live session rechecks use GET /api/auth/session and AuthGate.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Sign in',
  description: 'Sign in to manage commissions, orders, and account settings.',
  path: '/sign-in',
  noIndex: true,
})

// AuthStandalonePage mounts SignInForm. No data fetch in this page file.
export default function SignInPage() {
  return <AuthStandalonePage mode="sign-in" />
}
