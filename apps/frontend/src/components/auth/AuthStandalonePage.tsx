'use client'

import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'
import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { AuthModalMode } from '@/components/auth/AuthModalContext'
import { useRouter } from 'next/navigation'

/** Dedicated /sign-in, /sign-up, and /forgot-password pages: card only, no dimmed overlay. */
export default function AuthStandalonePage({ mode }: { mode: AuthModalMode }) {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')

  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        {mode === 'sign-in' ? (
          <SignInForm
            onSwitchToSignUp={() => router.push('/sign-up')}
            onSwitchToForgotPassword={() => router.push('/forgot-password')}
          />
        ) : mode === 'sign-up' ? (
          <SignUpForm onSwitchToSignIn={() => router.push('/sign-in')} />
        ) : (
          <ForgotPasswordForm onSwitchToSignIn={() => router.push('/sign-in')} />
        )}
      </div>
    </section>
  )
}
