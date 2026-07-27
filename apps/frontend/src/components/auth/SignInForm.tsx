'use client'

// Sign-in form. Local state goes to validation, then login in api.ts, then auth-service.
// On success the JWT is stored in the cookie, then the user is redirected by role.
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
import { useFormStarted } from '@/hooks/useFormStarted'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'

// Empty email and password before the user types.
const initialForm: SignInFormData = {
  email: '',
  password: '',
}

type SignInFormProps = {
  // True inside AuthModal so the title uses h2 instead of h1.
  embedded?: boolean
  titleId?: string
  // Called before redirect, used by the modal to close the overlay.
  onSuccess?: () => void
  onSwitchToSignUp?: () => void
  onSwitchToForgotPassword?: () => void
  /** Unverified account. Open the verify-pending card with this email. */
  onSwitchToVerifyPending?: (email: string) => void
}

// Renders sign-in on a standalone page or inside the auth modal.
export default function SignInForm({
  embedded = false,
  titleId,
  onSuccess,
  onSwitchToSignUp,
  onSwitchToForgotPassword,
  onSwitchToVerifyPending,
}: SignInFormProps) {
  const router = useRouter()
  // Controlled inputs for email and password.
  const [form, setForm] = useState<SignInFormData>(initialForm)
  // Field-level validation errors shown under each input.
  const [errors, setErrors] = useState<SignInFormErrors>({})
  // Passed to setJwtToken so the cookie lifetime matches user choice.
  const [rememberMe, setRememberMe] = useState(false)
  // True while login() is in flight, disables the form.
  const [loading, setLoading] = useState(false)
  // Submit stays disabled until the user has typed something.
  const { started, markStarted } = useFormStarted()

  // Skip the form when a JWT cookie is already present.
  useEffect(() => {
    const token = getJwtToken()
    if (token) {
      onSuccess?.()
      // Role from cookie goes to getPostLoginPath for the redirect target.
      router.replace(getPostLoginPath(getUserRole(token)))
    }
  }, [router, onSuccess])

  // Update one field and clear its error as the user edits.
  function updateField(key: keyof SignInFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Form then validateSignInForm then login (api.ts) then setJwtToken then role redirect.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Client validation first. Invalid fields never call auth-service.
    const validationErrors = validateSignInForm(form)
    if (hasSignInErrors(validationErrors)) {
      setErrors(validationErrors)
      // Focus the first invalid field so the user can fix it without hunting.
      const firstErrorField = Object.keys(validationErrors)[0]
      if (firstErrorField) document.getElementById(`sign-in-${firstErrorField}`)?.focus()
      return
    }

    setLoading(true)

    try {
      // api.ts POST /auth/login goes to auth-service, returns { token, role } on success.
      const response = await login(form.email, form.password)
      // Write JWT to cookie (session or persistent per rememberMe).
      setJwtToken(response.data.token, rememberMe)
      // Prefer role from the response body, then fall back to decoding the JWT payload.
      const role = response.data.role ?? getUserRole(response.data.token)
      // Modal closes here. Standalone pages may omit onSuccess.
      onSuccess?.()
      // Customers go to account. Admins go to the dashboard. See lib/auth.
      router.push(getPostLoginPath(role))
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      // Unverified email. Switch to verify-pending instead of showing a JWT error.
      if (/verify your email/i.test(message) && onSwitchToVerifyPending) {
        onSwitchToVerifyPending(form.email.trim().toLowerCase())
        return
      }
      // Generic copy avoids leaking whether the email exists.
      setErrors({ email: 'Invalid email or password.' })
    } finally {
      setLoading(false)
    }
  }

  // h1 on standalone pages, h2 when embedded in the modal.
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

      <form
        onSubmit={handleSubmit}
        onInput={markStarted}
        className="sign-in-form"
        noValidate
        aria-busy={loading}
      >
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
            {/* Remember me controls cookie lifetime. Forgot switches mode or route. */}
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

            <Button
              type="submit"
              disabled={loading || !started}
              className="sign-in-form__submit w-full"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </Button>
          </div>
        </fieldset>
      </form>

      {/* Modal uses a button. Standalone pages omit this footer and use /sign-up instead. */}
      {onSwitchToSignUp ? (
        <p className="sign-in-card__footer">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="sign-in-link field-control"
            onClick={onSwitchToSignUp}
          >
            Sign up
          </button>
        </p>
      ) : null}
    </div>
  )
}
