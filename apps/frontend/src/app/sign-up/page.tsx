import type { Metadata } from 'next'
import AuthStandalonePage from '@/components/auth/AuthStandalonePage'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'

/**
 * Dedicated /sign-up route.
 * Form then validation then registerCustomer (api.ts) then check-email UI.
 * No JWT yet. Activation continues on /verify-email from the inbox link.
 * acceptedTerms checkbox is client-only consent for Privacy and Terms before registerCustomer.
 */
export const metadata: Metadata = publicPageMetadata({
  title: 'Sign up',
  description: 'Create an account to track commissions and shop orders.',
  path: '/sign-up',
  noIndex: true,
})

// AuthStandalonePage mounts SignUpForm. No data fetch in this page file.
export default function SignUpPage() {
  return <AuthStandalonePage mode="sign-up" />
}
