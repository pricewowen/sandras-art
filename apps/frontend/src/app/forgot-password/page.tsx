import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Dedicated /forgot-password route.
 * Form then validation then requestPasswordReset (api.ts) then auth-service email.
 * Reset continues on /reset-password when the inbox link is opened.
 * Always soft-succeeds in the UI so email enumeration stays harder.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Forgot password',
  description: 'Enter your email to receive a password reset link.',
  path: '/forgot-password',
  noIndex: true,
})

// AuthStandalonePage mounts the forgot-password form. No JWT is stored here.
export default function ForgotPasswordPage() {
  return <AuthStandalonePage mode="forgot-password" />
}
