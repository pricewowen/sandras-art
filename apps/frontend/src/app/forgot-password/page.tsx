'use client'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { homeSectionAttrs } from '@/components/home/homeBand'
import { requestPasswordReset } from '@/lib/api'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import Link from 'next/link'
import { FormEvent, useState } from 'react'

export default function ForgotPasswordPage() {
  const { className: bandClass } = homeSectionAttrs('light')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Email is required.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      await requestPasswordReset(trimmed)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className={`${bandClass} auth-page`}>
      <div className="container-page auth-page__inner">
        <div className="sign-in-card">
          <header className="sign-in-card__header">
            <p className="subheading">Account</p>
            <h1 className="sign-in-card__title font-display">Forgot password</h1>
            <p className="sign-in-card__lede">
              We will email a reset link if an account exists for that address.
            </p>
          </header>

          {sent ? (
            <p className="sign-in-card__footer" role="status">
              If an account exists for that email, a reset link is on the way. Check your inbox.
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
            <Link href="/sign-in" className="sign-in-link sign-in-link--emphasis">
              Back to sign in
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
