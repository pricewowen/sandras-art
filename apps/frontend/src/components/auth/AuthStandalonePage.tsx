'use client'

import SignInForm from '@/components/auth/SignInForm'
import SignUpForm from '@/components/auth/SignUpForm'
import { homeSectionAttrs } from '@/components/home/homeBand'
import type { AuthModalMode } from '@/components/auth/AuthModalContext'
import { useRouter } from 'next/navigation'

/** Dedicated /sign-in and /sign-up pages: card only, no dimmed overlay. */
export default function AuthStandalonePage({ mode }: { mode: AuthModalMode }) {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')

  // Mode picks the form. Switch links navigate between the two routes.
  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        {mode === 'sign-in' ? (
          <SignInForm onSwitchToSignUp={() => router.push('/sign-up')} />
        ) : (
          <SignUpForm onSwitchToSignIn={() => router.push('/sign-in')} />
        )}
      </div>
    </section>
  )
}
