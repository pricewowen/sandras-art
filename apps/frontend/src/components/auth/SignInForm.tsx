'use client'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  type SignInFormData,
  type SignInFormErrors,
  hasSignInErrors,
  signInFieldMaxLength,
  validateSignInForm,
} from '@/lib/validation/signIn'
import { login, resendSignupVerification } from '@/lib/api'
import {
  getJwtToken,
  getPostLoginPath,
  getUserRole,
  setJwtToken,
} from '@/lib/auth'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'

const initialForm: SignInFormData = {
  email: '',
  password: '',
}

type SignInFormProps = {
  embedded?: boolean
  titleId?: string
  onSuccess?: () => void
  onSwitchToSignUp?: () => void
  onSwitchToForgotPassword?: () => void
}

export default function SignInForm({
  embedded = false,
  titleId,
  onSuccess,
  onSwitchToSignUp,
  onSwitchToForgotPassword,
}: SignInFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<SignInFormData>(initialForm)
  const [errors, setErrors] = useState<SignInFormErrors>({})
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [needsVerification, setNeedsVerification] = useState(false)
  const [resendBusy, setResendBusy] = useState(false)
  const [resendMessage, setResendMessage] = useState('')

  useEffect(() => {
    // Existing cookie skips the form and goes straight to the role home.
    const token = getJwtToken()
    if (token) {
      onSuccess?.()
      router.replace(getPostLoginPath(getUserRole(token)))
    }
  }, [router, onSuccess])

  function updateField(key: keyof SignInFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setFormError('')
    setNeedsVerification(false)
    setResendMessage('')
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validationErrors = validateSignInForm(form)
    if (hasSignInErrors(validationErrors)) {
      setErrors(validationErrors)
      const firstErrorField = Object.keys(validationErrors)[0]
      if (firstErrorField) document.getElementById(`sign-in-${firstErrorField}`)?.focus()
      return
    }

    setLoading(true)
    setFormError('')
    setNeedsVerification(false)
    setResendMessage('')

    try {
      // Login stores the JWT then routes by role from the response or token.
      const response = await login(form.email, form.password)
      setJwtToken(response.data.token, rememberMe)
      const role = response.data.role ?? getUserRole(response.data.token)
      onSuccess?.()
      router.push(getPostLoginPath(role))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      if (/verify your email/i.test(message)) {
        setNeedsVerification(true)
        setFormError(message.endsWith('.') ? message : `${message}.`)
      } else {
        setErrors({ email: 'Invalid email or password.' })
      }
    } finally {
      setLoading(false)
    }
  }

  async function handleResendVerification() {
    setResendBusy(true)
    setResendMessage('')
    try {
      const message = await resendSignupVerification(form.email)
      setResendMessage(message)
    } catch (error) {
      setResendMessage(
        error instanceof Error ? error.message : 'Could not resend verification email.',
      )
    } finally {
      setResendBusy(false)
    }
  }

  const TitleTag = embedded ? 'h2' : 'h1'

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <TitleTag id={titleId} className="sign-in-card__title font-display">
          Sign in
        </TitleTag>
        <p className="sign-in-card__lede">Access your account.</p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
        {formError ? (
          <p className="sign-in-error" role="alert" aria-live="assertive">
            {formError}
          </p>
        ) : null}

        {needsVerification ? (
          <div className="sign-in-form__actions">
            <Button
              type="button"
              disabled={resendBusy || !form.email.trim()}
              className="sign-in-form__submit w-full"
              onClick={() => void handleResendVerification()}
            >
              {resendBusy ? 'Sending…' : 'Resend verification email'}
            </Button>
            {resendMessage ? (
              <p className="sign-in-card__footer" role="status">
                {resendMessage}
              </p>
            ) : null}
          </div>
        ) : null}

        <fieldset className="sign-in-form__fieldset" disabled={loading}>
          <div className="sign-in-form__fields">
            <Input
              id="sign-in-email"
              name="email"
              type="email"
              label="Email"
              required
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              error={errors.email}
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              maxLength={signInFieldMaxLength.email}
            />

            <PasswordInput
              id="sign-in-password"
              name="password"
              label="Password"
              required
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              error={errors.password}
              autoComplete="current-password"
              placeholder="Enter your password"
              maxLength={signInFieldMaxLength.password}
            />
          </div>

          <div className="sign-in-form__actions">
            <div className="sign-in-form__utilities">
              <label className="sign-in-remember field-control">
                <input
                  type="checkbox"
                  name="remember"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="sign-in-remember__checkbox"
                />
                <span>Remember me</span>
              </label>
              {onSwitchToForgotPassword ? (
                <button
                  type="button"
                  className="sign-in-link field-control"
                  onClick={onSwitchToForgotPassword}
                >
                  Forgot password?
                </button>
              ) : (
                <Link href="/forgot-password" className="sign-in-link">
                  Forgot password?
                </Link>
              )}
            </div>

            <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </div>
        </fieldset>
      </form>

      {onSwitchToSignUp ? (
        <p className="sign-in-card__footer">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="sign-in-link sign-in-link--emphasis field-control"
            onClick={onSwitchToSignUp}
          >
            Sign up
          </button>
        </p>
      ) : null}
    </div>
  )
}
