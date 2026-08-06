'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Reset-password page. Reads ?token= from the forgot-password email link.
// New password goes to validation, then resetPasswordWithToken (api.ts), then auth-service.
// No JWT is stored here. User signs in next via /api/auth/login for a fresh HttpOnly cookie.
import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { Button } from '@/components/ui/Button'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Placeholders } from '@/lib/copy/placeholders'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { resetPasswordWithToken } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import {
  passwordMeetsRequirements,
  trimPassword,
  validateNewPassword,
} from '@/lib/validation/password'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { FormEvent, Suspense, useState } from 'react'
import { useFormStarted } from '@/hooks/useFormStarted'

// Inner form. useSearchParams requires a Suspense boundary in the page shell below.
function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  // Token from the reset email link query string.
  const token = searchParams.get('token')?.trim() ?? ''

  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Becomes true after submit so the checklist can show unmet rules.
  const [passwordChecked, setPasswordChecked] = useState(false)
  // True after api.ts succeeds, shows success copy then redirects to sign-in.
  const [done, setDone] = useState(false)
  // Submit stays disabled until the user has typed something.
  const { started, markStarted } = useFormStarted()

  // Form then validateNewPassword then resetPasswordWithToken. User signs in manually for JWT.
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!token) {
      setError('This reset link is missing or invalid.')
      return
    }
    setPasswordChecked(true)
    // Leading and trailing spaces never ship. Trim only on submit, not while typing.
    const nextPassword = trimPassword(password)
    if (nextPassword !== password) {
      setPassword(nextPassword)
    }
    const pwdErr = validateNewPassword(nextPassword)
    if (pwdErr) {
      setError(pwdErr)
      return
    }
    // Checklist failed. Keep error cleared so field invalid state drives the UI.
    if (!passwordMeetsRequirements(nextPassword)) {
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      // Gateway POST /auth/reset-password with token and new password (no JWT returned).
      await resetPasswordWithToken(token, nextPassword)
      setDone(true)
      // Give time to read success before sign-in (same-as-old errors stay on this page).
      window.setTimeout(() => router.push('/sign-in'), 4000)
    } catch (err) {
      setError(userFacingError(err, 'Could not reset password.'))
    } finally {
      setLoading(false)
    }
  }

  // Red checklist state after submit when rules still fail.
  const passwordInvalid = passwordChecked && !passwordMeetsRequirements(password)

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <h1 className="sign-in-card__title font-display">Reset password</h1>
        <p className="sign-in-card__lede">
          Choose a new password.
        </p>
      </header>

      {!token ? (
        // Missing token means the email link was truncated or user landed without ?token=.
        <p className="sign-in-card__footer" role="alert">
          This reset link is missing or invalid.{' '}
          <Link href="/forgot-password" className="sign-in-link sign-in-link--emphasis">
            Request a new one
          </Link>
          .
        </p>
      ) : done ? (
        // Success state before router.push('/sign-in') runs.
        <p className="sign-in-card__footer" role="status">
          Password updated. You can sign in with your new password. Redirecting to
          sign in…
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="sign-in-form"
          noValidate
          aria-busy={loading}
        >
          <fieldset className="sign-in-form__fieldset" disabled={loading}>
            <PasswordInput
              id="reset-password"
              name="password"
              label="New password"
              placeholder={Placeholders.newPassword}
              required
              value={password}
              onChange={(event) => {
                markStarted()
                setPassword(event.target.value)
                setPasswordChecked(false)
                setError(null)
              }}
              invalid={passwordInvalid}
              error={error ?? undefined}
              autoComplete="new-password"
              maxLength={FieldLimits.passwordMax}
            >
              {/* Live rules run in the browser before api.ts is called. */}
              <PasswordRequirements password={password} showFailures={passwordInvalid} />
            </PasswordInput>
            <div className="sign-in-form__actions">
              <Button
                type="submit"
                disabled={loading || !started}
                className="sign-in-form__submit w-full"
              >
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

// Page shell with Suspense boundary for search params.
export default function ResetPasswordPage() {
  // Light auth band matches sign-in and other standalone auth cards.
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
