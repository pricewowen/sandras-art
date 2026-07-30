'use client'

// Verify-pending UI after sign-in fails because email is not verified yet.
// Used by AuthModal (pendingEmail from context) and /verify-pending (email from ?email=).
// Resend goes to resendSignupVerification in api.ts, then auth-service. No JWT until the email link is opened.
import { userFacingError } from '@/lib/errors/userFacingMessage'
import { Button } from '@/components/ui/Button'
import { resendSignupVerification } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import Link from 'next/link'
import { useState } from 'react'

type VerifyPendingFormProps = {
  // Email from sign-in error handler or /verify-pending?email= query param.
  email: string
  // True inside AuthModal so the title uses h2 instead of h1.
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

// Shown after sign-in fails because the account is not email-verified yet.
// Email comes from sign-in error handler or /verify-pending?email= query param.
export default function VerifyPendingForm({
  email,
  embedded = false,
  titleId,
  onSwitchToSignIn,
}: VerifyPendingFormProps) {
  // Normalize and cap length before showing or sending to api.ts.
  const trimmedEmail = email.trim().toLowerCase().slice(0, FieldLimits.email)
  const [loading, setLoading] = useState(false)
  // Success text returned by api.ts after a resend.
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Button click then resendSignupVerification (api.ts) then auth-service emails a fresh link.
  async function handleResend() {
    if (!trimmedEmail) {
      setError('Email is missing. Go back and sign in again.')
      return
    }
    setLoading(true)
    setError(null)
    setMessage(null)
    try {
      // Gateway resend. Still no JWT until /verify-email completes via /api/auth/verify-email.
      const result = await resendSignupVerification(trimmedEmail)
      // Success string from api.ts becomes the status paragraph under the lede.
      setMessage(result)
    } catch (err) {
      setError(userFacingError(err, 'Could not resend verification email.'))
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
          Verify email
        </TitleTag>
        <p className="sign-in-card__lede">
          Check your inbox to verify your email.
        </p>
      </header>

      {/* Remind the user which inbox to check when email was handed off. */}
      <p className="sign-in-card__footer" role="status">
        {trimmedEmail ? (
          <>
            We sent a verification link to <strong>{trimmedEmail}</strong>. Open it to
            confirm your email.
          </>
        ) : (
          <>Check your inbox for the verification link, then sign in.</>
        )}
      </p>

      {error ? (
        <p className="sign-in-error" role="alert" aria-live="assertive">
          {error}
        </p>
      ) : null}

      {message ? (
        <p className="sign-in-card__footer" role="status">
          {message}
        </p>
      ) : null}

      <div className="sign-in-form">
        <div className="sign-in-form__actions">
          {/* Disabled when email was never handed off from sign-in. */}
          <Button
            type="button"
            disabled={loading || !trimmedEmail}
            className="sign-in-form__submit w-full"
            onClick={() => void handleResend()}
          >
            {loading ? 'Sending…' : 'Resend verification'}
          </Button>
        </div>
      </div>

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
