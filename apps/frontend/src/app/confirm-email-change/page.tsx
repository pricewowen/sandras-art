'use client'

// Confirm email change. Reads the token from the URL, calls confirmEmailChange, stores the JWT cookie, then sends the user to their account.
import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { confirmEmailChange } from '@/lib/api'
import {
  ADMIN_ACCOUNT_SETTINGS_PATH,
  CUSTOMER_POST_LOGIN_PATH,
  getUserRole,
  isAdminRole,
  setJwtToken,
} from '@/lib/auth'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, Suspense, useState } from 'react'

// Reads ?token= from the email-change confirmation link.
function ConfirmEmailChangeForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  // Footer link target updates after JWT role is known.
  const [accountHref, setAccountHref] = useState(CUSTOMER_POST_LOGIN_PATH)

  // api.ts confirms new email, returns fresh JWT, redirect goes to account settings.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This confirmation link is missing or invalid.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      // api.ts POST /auth/confirm-email-change returns updated JWT.
      const result = await confirmEmailChange(token)
      setJwtToken(result.token)
      const role = getUserRole(result.token)
      const next = isAdminRole(role) ? ADMIN_ACCOUNT_SETTINGS_PATH : CUSTOMER_POST_LOGIN_PATH
      setAccountHref(next)
      setDone(true)
      window.setTimeout(() => router.replace(next), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not confirm email change.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <h1 className="sign-in-card__title font-display">Confirm new email</h1>
        <p className="sign-in-card__lede">
          Confirm your new email.
        </p>
      </header>

      {!token ? (
        // Invalid confirmation link from account settings email change.
        <p className="sign-in-card__footer" role="alert">
          This confirmation link is missing or invalid.{' '}
          <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
            Sign in
          </Link>
          .
        </p>
      ) : done ? (
        // Fresh JWT stored, redirect to account settings follows.
        <p className="sign-in-card__footer" role="status">
          Email updated. Opening account settings…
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
                {loading ? 'Confirming…' : 'Confirm new email'}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      <p className="sign-in-card__footer">
        <Link href={accountHref} className="sign-in-link sign-in-link--emphasis">
          Back to account
        </Link>
      </p>
    </div>
  )
}

// Page shell with Suspense for useSearchParams.
export default function ConfirmEmailChangePage() {
  const { className: bandClass } = homeSectionAttrs('light')
  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        <Suspense fallback={<p className="sign-in-card__lede">Loading…</p>}>
          <ConfirmEmailChangeForm />
        </Suspense>
      </div>
    </section>
  )
}
