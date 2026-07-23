import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create an account to track commissions and shop orders.',
  robots: { index: false, follow: false },
}

export default function SignUpPage() {
  return <AuthStandalonePage mode="sign-up" />
}
