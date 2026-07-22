'use client'

import { Button } from '@/components/ui/Button'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { resetPasswordWithToken } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, Suspense, useState } from 'react'

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This reset link is missing or invalid.')
      return
    }
    if (password.length < FieldLimits.passwordMin) {
      setError(`Password must be at least ${FieldLimits.passwordMin} characters.`)
      return
    }
    if (password.length > FieldLimits.passwordMax) {
      setError(`Password must be ${FieldLimits.passwordMax} characters or fewer.`)
      return
    }

    setLoading(true)
    setError(null)
    try {
      await resetPasswordWithToken(token, password)
      setDone(true)
      window.setTimeout(() => router.push('/sign-in'), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <h1 className="sign-in-card__title font-display">Reset password</h1>
        <p className="sign-in-card__lede">Choose a new password for your account.</p>
      </header>

      {!token ? (
        <p className="sign-in-card__footer" role="alert">
          This reset link is missing or invalid.{' '}
          <Link href="/forgot-password" className="sign-in-link sign-in-link--emphasis">
            Request a new one
          </Link>
          .
        </p>
      ) : done ? (
        <p className="sign-in-card__footer" role="status">
          Password updated. Redirecting to sign in…
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
          <fieldset className="sign-in-form__fieldset" disabled={loading}>
            <PasswordInput
              id="reset-password"
              name="password"
              label="New password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={error ?? undefined}
              autoComplete="new-password"
              maxLength={FieldLimits.passwordMax}
            />
            <div className="sign-in-form__actions">
              <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
                {loading ? 'Updating…' : 'Update password'}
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

export default function ResetPasswordPage() {
  const { className: bandClass } = homeSectionAttrs('light')
  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        <Suspense fallback={<p className="sign-in-card__lede">Loading…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </section>
  )
}
