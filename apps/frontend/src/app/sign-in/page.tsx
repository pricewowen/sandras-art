import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your Sandra Armstrong account.',
  robots: { index: false, follow: false },
}

export default function SignInPage() {
  return <AuthStandalonePage mode="sign-in" />
}
