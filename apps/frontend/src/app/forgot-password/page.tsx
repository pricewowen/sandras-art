import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

// Forgot-password metadata. Email form calls requestPasswordReset in api.ts.
// Form then validation then api.ts then auth-service email. Reset continues on /reset-password.
export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Enter your email to receive a password reset link.',
  robots: { index: false, follow: false },
}

// Dedicated /forgot-password route. Reset token flow continues on /reset-password.
export default function ForgotPasswordPage() {
  return <AuthStandalonePage mode="forgot-password" />
}
