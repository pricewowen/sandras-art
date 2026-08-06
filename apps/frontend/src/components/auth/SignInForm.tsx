// Sign-in form used by AuthModal and the /sign-in standalone page.
// Flow: local state, then validateSignInForm, then POST /api/auth/login.
// The BFF sets an HttpOnly jwt cookie. Browser JS never reads document.cookie for the token.
// Role comes back in the JSON body. Session UI later uses GET /api/auth/session.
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
  fetchAuthSession,
  getPostLoginPath,
  notifyAuthChange,
} from '@/lib/auth'
import { trimPassword } from '@/lib/validation/password'
import { useFormStarted } from '@/hooks/useFormStarted'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useState } from 'react'

// Empty fields until the user types. Remember-me is separate state below.
const initialForm: SignInFormData = {
  email: '',
  password: '',
}

type SignInFormProps = {
  // True inside AuthModal so the title uses h2 instead of h1.
  embedded?: boolean
  titleId?: string
  // Modal closes the overlay. Standalone pages usually omit this.
  onSuccess?: () => void
  // Modal switches mode. Standalone pages pass router.push handlers instead.
  onSwitchToSignUp?: () => void
  onSwitchToForgotPassword?: () => void
  // Unverified login error hands the typed email to verify-pending.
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
  // Passed to /api/auth/login so the BFF can lengthen cookie max-age when supported.
  const [rememberMe, setRememberMe] = useState(false)
  const [loading, setLoading] = useState(false)
  // Submit stays disabled until the user has typed something.
  const { started, markStarted } = useFormStarted()

  // Skip the form when GET /api/auth/session already reports an authenticated cookie.
  useEffect(() => {
    void fetchAuthSession().then((session) => {
      if (!session.authenticated) return
      onSuccess?.()
      // Role from session decides /admin/dashboard vs home.
      router.replace(getPostLoginPath(session.role))
    })
  }, [router, onSuccess])

  // Keep field state in sync and clear that field's error as the user edits.
  // markStarted here (not form onInput) so Playwright fill and controlled inputs enable submit.
  function updateField(key: keyof SignInFormData, value: string) {
    markStarted()
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Validate locally, then POST /api/auth/login, then redirect by role.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    // Leading and trailing spaces never ship. Trim only on submit, not while typing.
    const password = trimPassword(form.password)
    if (password !== form.password) {
      setForm((previous) => ({ ...previous, password }))
    }
    const payload = { ...form, password }

    const validationErrors = validateSignInForm(payload)
    if (hasSignInErrors(validationErrors)) {
      setErrors(validationErrors)
      // Focus the first invalid control so keyboard users land on the problem.
      const firstErrorField = Object.keys(validationErrors)[0]
      if (firstErrorField) document.getElementById(`sign-in-${firstErrorField}`)?.focus()
      return
    }

    setLoading(true)

    try {
      // Same-origin BFF. Sets HttpOnly jwt cookie. Response body has role and email only.
      const response = await login(payload.email, password, rememberMe)
      // Tell AuthGate, header, and other listeners the cookie just changed.
      notifyAuthChange()
      const role = response.data.role ?? null
      // Dismiss AuthModal before navigating so overlay and redirect do not fight.
      onSuccess?.()
      router.push(getPostLoginPath(role))
    } catch (error) {
      const raw = error instanceof Error ? error.message : ''
      // auth-service rejects unverified accounts. Hand email to verify-pending UI.
      if (/verify your email/i.test(raw) && onSwitchToVerifyPending) {
        onSwitchToVerifyPending(form.email.trim().toLowerCase())
        return
      }
      // Soft-disabled accounts get distinct copy (not the generic invalid credentials line).
      if (/account is disabled/i.test(raw)) {
        setErrors({
          email: 'This account is disabled. Contact us for help.',
        })
        return
      }
      // Generic copy so callers cannot tell email-missing from wrong password.
      setErrors({ email: 'Invalid email or password.' })
    } finally {
      setLoading(false)
    }
  }

  // h2 inside AuthModal so the page keeps a single h1. h1 on /sign-in.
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
              placeholder={Placeholders.password}
              maxLength={signInFieldMaxLength.password}
            />
          </div>

          <div className="sign-in-form__actions">
            <div className="sign-in-form__utilities">
              {/* rememberMe is sent to /api/auth/login with the credentials. */}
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
              {/* Modal uses switchMode. Standalone pages link to /forgot-password. */}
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

      {/* Switcher shown whenever onSwitchToSignUp is passed (modal and /sign-in). */}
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
