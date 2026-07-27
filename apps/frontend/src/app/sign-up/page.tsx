import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

// Sign-up page metadata. Registration and verify-email prompt are in SignUpForm.
// Form then validation then registerCustomer (api.ts) then check-email UI. No JWT yet.
export const metadata: Metadata = {
  title: 'Sign up',
  description: 'Create an account to track commissions and shop orders.',
  robots: { index: false, follow: false },
}

// Dedicated /sign-up route. No JWT until user completes /verify-email link.
export default function SignUpPage() {
  return <AuthStandalonePage mode="sign-up" />
}
