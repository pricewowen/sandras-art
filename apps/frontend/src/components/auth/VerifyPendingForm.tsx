'use client'

// Verify-pending UI: resendSignupVerification() in api.ts (no JWT until email link is opened).
import { Button } from '@/components/ui/Button'
import { resendSignupVerification } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import Link from 'next/link'
import { useState } from 'react'

type VerifyPendingFormProps = {
  email: string
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

/** Shown after sign-in fails because the account is not email-verified yet. */
// Email comes from sign-in error handler or /verify-pending?email= query param.
export default function VerifyPendingForm({
  email,
  embedded = false,
  titleId,
  onSwitchToSignIn,
}: VerifyPendingFormProps) {
  const trimmedEmail = email.trim().toLowerCase().slice(0, FieldLimits.email)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Ask api.ts to resend the signup verification email for this address.
  async function handleResend() {
    if (!trimmedEmail) {
      setError('Email is missing. Go back and sign in again.')
      return
    }
    setLoading(true)
    setError(null)
    setMessage(null)
    try {
      // api.ts POST /auth/resend-verification, still no JWT until /verify-email completes.
      const result = await resendSignupVerification(trimmedEmail)
      setMessage(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.')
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
          Verify email
        </TitleTag>
        <p className="sign-in-card__lede">
          Check your inbox to verify your email.
        </p>
      </header>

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
