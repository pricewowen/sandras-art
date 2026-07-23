'use client'

import { Button } from '@/components/ui/Button'
import { Placeholders } from '@/lib/copy/placeholders'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  type SignInFormData,
  type SignInFormErrors,
  hasSignInErrors,
  signInFieldMaxLength,
  validateSignInForm,
} from '@/lib/validation/signIn'
import { login } from '@/lib/api'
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
  /** Unverified account — open the verify-pending card with this email. */
  onSwitchToVerifyPending?: (email: string) => void
}

export default function SignInForm({
  embedded = false,
  titleId,
  onSuccess,
  onSwitchToSignUp,
  onSwitchToForgotPassword,
  onSwitchToVerifyPending,
}: SignInFormProps) {
  const router = useRouter()
  const [form, setForm] = useState<SignInFormData>(initialForm)
  const [errors, setErrors] = useState<SignInFormErrors>({})
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const token = getJwtToken()
    if (token) {
      onSuccess?.()
      router.replace(getPostLoginPath(getUserRole(token)))
    }
  }, [router, onSuccess])

  function updateField(key: keyof SignInFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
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

    try {
      const response = await login(form.email, form.password)
      setJwtToken(response.data.token, rememberMe)
      const role = response.data.role ?? getUserRole(response.data.token)
      onSuccess?.()
      router.push(getPostLoginPath(role))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      if (/verify your email/i.test(message) && onSwitchToVerifyPending) {
        onSwitchToVerifyPending(form.email.trim().toLowerCase())
        return
      }
      setErrors({ email: 'Invalid email or password.' })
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
          Sign in
        </TitleTag>
        <p className="sign-in-card__lede">
          Manage your commissions, orders, and account.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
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
              placeholder={Placeholders.email}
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
