'use client'

// Standalone auth routes (/sign-in, /sign-up, etc.) render one form and navigate between them.
// Unlike the modal, mode changes use router.push. Successful sign-in still goes through
// POST /api/auth/login, then HttpOnly cookie, then role redirect.
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import VerifyPendingForm from '@/components/auth/VerifyPendingForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { AuthModalMode } from '@/components/auth/AuthModalContext'
import { useRouter } from 'next/navigation'

// Dedicated auth pages: card only, no dimmed overlay.
// Unlike the modal, successful sign-in here uses router.push instead of close().
// mode comes from the route page (/sign-in, /sign-up, /forgot-password, /verify-pending).
export default function AuthStandalonePage({
  mode,
  pendingEmail = '',
}: {
  mode: AuthModalMode
  // Prefill for verify-pending from ?email= on the standalone route.
  pendingEmail?: string
}) {
  const router = useRouter()
  // Shared light band styling with other marketing-adjacent pages.
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        {mode === 'sign-in' ? (
          // Form then validateSignInForm then POST /api/auth/login then HttpOnly cookie then role redirect.
          <SignInForm
            // Route changes replace modal switchMode for forgot / sign-up / verify-pending.
            onSwitchToSignUp={() => router.push('/sign-up')}
            onSwitchToForgotPassword={() => router.push('/forgot-password')}
            onSwitchToVerifyPending={(email) =>
              // Unverified sign-in error goes to this route with the typed email.
              router.push(`/verify-pending?email=${encodeURIComponent(email)}`)
            }
          />
        ) : mode === 'sign-up' ? (
          // Register then verify-email link. Terms checkbox required. No JWT until verify completes.
          <SignUpForm onSwitchToSignIn={() => router.push('/sign-in')} />
        ) : mode === 'forgot-password' ? (
          // Request reset email. Token page is /reset-password.
          <ForgotPasswordForm onSwitchToSignIn={() => router.push('/sign-in')} />
        ) : (
          // verify-pending mode reads email from page search params via pendingEmail prop.
          <VerifyPendingForm
            email={pendingEmail}
            onSwitchToSignIn={() => router.push('/sign-in')}
          />
        )}
      </div>
    </section>
  )
}
