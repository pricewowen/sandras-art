'use client'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  type SignInFormData,
  type SignInFormErrors,
  hasSignInErrors,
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
import { FormEvent, useEffect, useState } from 'react'

const initialForm: SignInFormData = {
  email: '',
  password: '',
}

export default function SignInForm() {
  const router = useRouter()
  const [form, setForm] = useState<SignInFormData>(initialForm)
  const [errors, setErrors] = useState<SignInFormErrors>({})
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    const token = getJwtToken()
    if (token) {
      router.replace(getPostLoginPath(getUserRole(token)))
    }
  }, [router])

  function updateField(key: keyof SignInFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSuccessMessage('')
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSuccessMessage('')

    const validationErrors = validateSignInForm(form)
    if (hasSignInErrors(validationErrors)) {
      setErrors(validationErrors)
      const firstErrorField = Object.keys(validationErrors)[0]
      if (firstErrorField) document.getElementById(firstErrorField)?.focus()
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
        <p className="sign-in-card__lede">Sign in to access your account.</p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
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
