'use client'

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

function ConfirmEmailChangeForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [accountHref, setAccountHref] = useState(CUSTOMER_POST_LOGIN_PATH)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This confirmation link is missing or invalid.')
      return
    }

    setLoading(true)
    setError(null)
    try {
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
          Confirm your new sign-in email.
        </p>
      </header>

      {!token ? (
        <p className="sign-in-card__footer" role="alert">
          This confirmation link is missing or invalid.{' '}
          <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
            Sign in
          </Link>
          .
        </p>
      ) : done ? (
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
