import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

/**
 * Dedicated /forgot-password route.
 * Form then validation then requestPasswordReset (api.ts) then auth-service email.
 * Reset continues on /reset-password when the inbox link is opened.
 */
export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Enter your email to receive a password reset link.',
  robots: { index: false, follow: false },
}

// AuthStandalonePage mounts the forgot-password form. No JWT is stored here.
export default function ForgotPasswordPage() {
  return <AuthStandalonePage mode="forgot-password" />
}
