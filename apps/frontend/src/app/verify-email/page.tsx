'use client'

import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { verifySignupEmail } from '@/lib/api'
import { getPostLoginPath, setJwtToken } from '@/lib/auth'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, Suspense, useRef, useState } from 'react'

function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const submittingRef = useRef(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This verification link is missing or invalid.')
      return
    }
    // Guard before React re-renders; loading/disabled alone can miss a double-click.
    if (submittingRef.current || done) return
    submittingRef.current = true

    setLoading(true)
    setError(null)
    try {
      const result = await verifySignupEmail(token)
      setJwtToken(result.token)
      setDone(true)
      window.setTimeout(() => router.replace(getPostLoginPath(result.role)), 1500)
    } catch (err) {
      submittingRef.current = false
      setError(err instanceof Error ? err.message : 'Could not verify email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <h1 className="sign-in-card__title font-display">Verify email</h1>
        <p className="sign-in-card__lede">
          Confirm your email to activate your Sandra&apos;s Art account.
        </p>
      </header>

      {!token ? (
        <p className="sign-in-card__footer" role="alert">
          This verification link is missing or invalid.{' '}
          <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
            Back to sign in
          </Link>
          .
        </p>
      ) : done ? (
        <p className="sign-in-card__footer" role="status">
          Email verified. Taking you to your account…
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
          {error ? (
            <p className="sign-in-card__footer" role="alert">
              {error}
            </p>
          ) : null}
          <fieldset className="sign-in-form__fieldset" disabled={loading}>
            <div className="sign-in-form__actions">
              <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
                {loading ? 'Verifying…' : 'Verify email'}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      <p className="sign-in-card__footer">
        <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
          Back to sign in
        </Link>
      </p>
    </div>
  )
}

export default function VerifyEmailPage() {
  const { className: bandClass } = homeSectionAttrs('light')
  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        <Suspense fallback={<p className="sign-in-card__lede">Loading…</p>}>
          <VerifyEmailForm />
        </Suspense>
      </div>
    </section>
  )
}
