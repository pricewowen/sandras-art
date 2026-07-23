'use client'

// Forgot-password form. Email state goes to requestPasswordReset in api.ts, which sends an inbox link. No JWT is stored.
import { Button } from '@/components/ui/Button'
import { Placeholders } from '@/lib/copy/placeholders'
import { Input } from '@/components/ui/Input'
import { requestPasswordReset } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import Link from 'next/link'
import { FormEvent, useState } from 'react'

type ForgotPasswordFormProps = {
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

// Sends a reset email. User completes flow on /reset-password?token=… (separate page).
export default function ForgotPasswordForm({
  embedded = false,
  titleId,
  onSwitchToSignIn,
}: ForgotPasswordFormProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // True after api.ts succeeds, hides the form and shows confirmation copy.
  const [sent, setSent] = useState(false)

  // Validate email locally then call api.ts (no cookie written here).
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email is required.')
      return
    }
    if (trimmed.length > FieldLimits.email) {
      setError(`Email must be ${FieldLimits.email} characters or fewer.`)
      return
    }
    if (!isValidEmail(trimmed)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      // api.ts POST /auth/forgot-password always responds generically for security.
      await requestPasswordReset(trimmed)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.')
    } finally {
      setLoading(false)
    }
  }

  const TitleTag = embedded ? 'h2' : 'h1'

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <TitleTag id={titleId} className="sign-in-card__title font-display">
          Reset password
        </TitleTag>
        <p className="sign-in-card__lede">
          Enter your email to receive a reset link.
        </p>
      </header>

      {sent ? (
        <p className="sign-in-card__footer" role="status">
          If your account exists, check your inbox and spam folder for a reset link.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
          <fieldset className="sign-in-form__fieldset" disabled={loading}>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              label="Email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={error ?? undefined}
              autoComplete="email"
              inputMode="email"
              placeholder={Placeholders.email}
              maxLength={FieldLimits.email}
            />
            <div className="sign-in-form__actions">
              <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
                {loading ? 'Sending…' : 'Send reset link'}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      <p className="sign-in-card__footer">
        {onSwitchToSignIn ? (
          <button
            type="button"
            className="sign-in-link sign-in-link--emphasis field-control"
            onClick={onSwitchToSignIn}
          >
            Back to sign in
          </button>
        ) : (
          <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
            Back to sign in
          </Link>
        )}
      </p>
    </div>
  )
}
