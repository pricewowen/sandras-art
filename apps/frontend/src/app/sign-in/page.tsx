import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'

// SEO metadata only. Auth flow lives in SignInForm.
// Form then validation then login (api.ts) then JWT cookie then role redirect.
export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to manage commissions, orders, and account settings.',
  robots: { index: false, follow: false },
}

// Dedicated /sign-in route wraps SignInForm via AuthStandalonePage.
export default function SignInPage() {
  return <AuthStandalonePage mode="sign-in" />
}
