import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Reset your Sandra Armstrong account password.',
  robots: { index: false, follow: false },
}

export default function ForgotPasswordPage() {
  return <AuthStandalonePage mode="forgot-password" />
}
