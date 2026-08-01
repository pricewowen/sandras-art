// Forgot-password form used by AuthModal and the /forgot-password standalone page.
// Email goes to validation, then requestPasswordReset in api.ts, then auth-service.
// auth-service emails a reset link. No JWT is stored here. User signs in after /reset-password.
import { userFacingError } from '@/lib/errors/userFacingMessage'
import { Button } from '@/components/ui/Button'
import { Placeholders } from '@/lib/copy/placeholders'
import { Input } from '@/components/ui/Input'
import { requestPasswordReset } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { useFormStarted } from '@/hooks/useFormStarted'

type ForgotPasswordFormProps = {
  // True inside AuthModal so the title uses h2 instead of h1.
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

// Sends a reset email. User completes flow on /reset-password?token= (separate page).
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
  // Submit stays disabled until the user has typed something.
  const { started, markStarted } = useFormStarted()

  // Form then local email checks then requestPasswordReset (api.ts). No cookie written here.
  // auth-service always returns a generic success so email existence stays private.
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
      // Gateway POST /auth/forgot-password goes to auth-service.
      // Response is always generic so callers cannot probe which emails exist.
      await requestPasswordReset(trimmed)
      // Swap the form for confirmation copy. Reset completes on /reset-password?token=.
      setSent(true)
    } catch (err) {
      setError(userFacingError(err, 'Could not send reset email.'))
    } finally {
      setLoading(false)
    }
  }

  // h2 inside AuthModal so the page keeps a single h1. h1 on standalone routes.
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
        // Same success copy whether or not the account exists.
        <p className="sign-in-card__footer" role="status">
          If your account exists, check your inbox and spam folder for a reset link.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="sign-in-form"
          noValidate
          aria-busy={loading}
        >
          <fieldset className="sign-in-form__fieldset" disabled={loading}>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              label="Email"
              required
              value={email}
              onChange={(event) => {
                markStarted()
                setEmail(event.target.value)
              }}
              error={error ?? undefined}
              autoComplete="email"
              inputMode="email"
              placeholder={Placeholders.email}
              maxLength={FieldLimits.email}
            />
            <div className="sign-in-form__actions">
              <Button
                type="submit"
                disabled={loading || !started}
                className="sign-in-form__submit w-full"
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      {/* Modal uses a button. Standalone pages link to /sign-in. */}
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
