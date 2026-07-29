'use client'

// Confirm email change. Reads ?token= from the account-settings confirmation email.
// Token goes to confirmEmailChange (api.ts) then auth-service, then a fresh JWT cookie, then account settings.
import { Button } from '@/components/ui/Button'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { confirmEmailChange } from '@/lib/api'
import {
  ADMIN_ACCOUNT_SETTINGS_PATH,
  CUSTOMER_ACCOUNT_SETTINGS_PATH,
  getUserRole,
  isAdminRole,
  setJwtToken,
} from '@/lib/auth'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, Suspense, useState } from 'react'

// Inner form. useSearchParams requires a Suspense boundary in the page shell below.
function ConfirmEmailChangeForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Token from the email-change confirmation link query string.
  const token = searchParams.get('token')?.trim() ?? ''

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  // Footer link target updates after JWT role is known.
  const [accountHref, setAccountHref] = useState(CUSTOMER_ACCOUNT_SETTINGS_PATH)

  // Button submit then api.ts confirm then setJwtToken then role-based account settings.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This confirmation link is missing or invalid.')
      return
    }

    setLoading(true)
    setError(null)
    try {
      // api.ts POST /auth/confirm-email-change goes to auth-service, returns updated JWT.
      const result = await confirmEmailChange(token)
      setJwtToken(result.token)
      const role = getUserRole(result.token)
      // Admins land on admin account settings. Customers land on customer account.
      const next = isAdminRole(role)
        ? ADMIN_ACCOUNT_SETTINGS_PATH
        : CUSTOMER_ACCOUNT_SETTINGS_PATH
      setAccountHref(next)
      setDone(true)
      // Short delay so the success copy is readable before navigation.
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
        // Fresh JWT stored. Redirect to account settings follows.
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
  // Light auth band matches sign-in and other standalone auth cards.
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
