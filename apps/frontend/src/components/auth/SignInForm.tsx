'use client'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  type SignInFormData,
  type SignInFormErrors,
  hasSignInErrors,
  signInFieldLabels,
  validateSignInField,
  validateSignInForm,
} from '@/lib/validation/signIn'
import { login } from '@/lib/api'
import {
  getJwtToken,
  getPostLoginPath,
  getUserRole,
  setJwtToken,
} from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useRef, useState } from 'react'

const initialForm: SignInFormData = {
  email: '',
  password: '',
}

export default function SignInForm() {
  const router = useRouter()
  const [form, setForm] = useState<SignInFormData>(initialForm)
  const [errors, setErrors] = useState<SignInFormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof SignInFormData, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const summaryRef = useRef<HTMLDivElement>(null)

  const errorEntries = Object.entries(errors) as [keyof SignInFormData, string][]
  const showSummary = submitted && errorEntries.length > 0

  useEffect(() => {
    const token = getJwtToken()
    if (token) {
      router.replace(getPostLoginPath(getUserRole(token)))
    }
  }, [router])

  useEffect(() => {
    if (showSummary && summaryRef.current) {
      summaryRef.current.focus()
    }
  }, [showSummary])

  function updateField(key: keyof SignInFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSuccessMessage('')

    if (touched[key] || submitted) {
      const fieldError = validateSignInField(key, value)
      setErrors((previous) => {
        const next = { ...previous }
        if (fieldError) next[key] = fieldError
        else delete next[key]
        return next
      })
    }
  }

  function handleBlur(key: keyof SignInFormData) {
    setTouched((previous) => ({ ...previous, [key]: true }))
    const fieldError = validateSignInField(key, form[key])
    setErrors((previous) => {
      const next = { ...previous }
      if (fieldError) next[key] = fieldError
      else delete next[key]
      return next
    })
  }

  function focusField(key: keyof SignInFormData) {
    const element = document.getElementById(key)
    element?.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setSuccessMessage('')

    const validationErrors = validateSignInForm(form)
    if (hasSignInErrors(validationErrors)) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)

    try {
      const response = await login(form.email, form.password)
      setJwtToken(response.data.token, rememberMe)
      const role = response.data.role ?? getUserRole(response.data.token)
      router.push(getPostLoginPath(role))
    } catch {
      setErrors({ email: 'Invalid email or password.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <h1 className="sign-in-card__title font-display">Sign in</h1>
        <p className="sign-in-card__lede">
          Sign in to access your account.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
        {showSummary ? (
          <div
            ref={summaryRef}
            className="sign-in-error-summary"
            role="alert"
            tabIndex={-1}
          >
            <p className="sign-in-error-summary__title">Please fix the following:</p>
            <ul className="sign-in-error-summary__list">
              {errorEntries.map(([field, message]) => (
                <li key={field}>
                  <button
                    type="button"
                    className="sign-in-error-summary__link field-control"
                    onClick={() => focusField(field)}
                  >
                    <span className="sign-in-error-summary__field">{signInFieldLabels[field]}:</span>{' '}
                    {message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {successMessage ? (
          <p className="sign-in-success" role="status" aria-live="polite">
            {successMessage}
          </p>
        ) : null}

        <fieldset className="sign-in-form__fields" disabled={loading}>
          <Input
            id="email"
            name="email"
            type="email"
            label="Email"
            required
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
            onBlur={() => handleBlur('email')}
            error={errors.email}
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
          />

          <PasswordInput
            id="password"
            name="password"
            label="Password"
            required
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            onBlur={() => handleBlur('password')}
            error={errors.password}
            autoComplete="current-password"
            placeholder="Enter your password"
          />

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
            <button type="button" className="sign-in-link field-control">
              Forgot your password?
            </button>
          </div>

          <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </fieldset>
      </form>

      <p className="sign-in-card__footer">
        Don&apos;t have an account?{' '}
        <button type="button" className="sign-in-link sign-in-link--emphasis field-control">
          Sign up
        </button>
      </p>
    </div>
  )
}
