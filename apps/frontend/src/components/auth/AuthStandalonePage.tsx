'use client'

import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import VerifyPendingForm from '@/components/auth/VerifyPendingForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { AuthModalMode } from '@/components/auth/AuthModalContext'
import { useRouter } from 'next/navigation'

/** Dedicated auth pages: card only, no dimmed overlay. */
export default function AuthStandalonePage({
  mode,
  pendingEmail = '',
}: {
  mode: AuthModalMode
  pendingEmail?: string
}) {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        {mode === 'sign-in' ? (
          <SignInForm
            onSwitchToSignUp={() => router.push('/sign-up')}
            onSwitchToForgotPassword={() => router.push('/forgot-password')}
            onSwitchToVerifyPending={(email) =>
              router.push(`/verify-pending?email=${encodeURIComponent(email)}`)
            }
          />
        ) : mode === 'sign-up' ? (
          <SignUpForm onSwitchToSignIn={() => router.push('/sign-in')} />
        ) : mode === 'forgot-password' ? (
          <ForgotPasswordForm onSwitchToSignIn={() => router.push('/sign-in')} />
        ) : (
          <VerifyPendingForm
            email={pendingEmail}
            onSwitchToSignIn={() => router.push('/sign-in')}
          />
        )}
      </div>
    </section>
  )
}
