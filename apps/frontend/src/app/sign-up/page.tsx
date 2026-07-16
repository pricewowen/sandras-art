import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create your Sandra Armstrong account.',
  robots: { index: false, follow: false },
}

export default function SignUpPage() {
  return <AuthStandalonePage mode="sign-up" />
}
