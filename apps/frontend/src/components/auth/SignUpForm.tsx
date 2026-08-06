// Sign-up form used by AuthModal and the /sign-up standalone page.
// Local state goes to validation, then registerCustomer in api.ts, then auth-service.
// auth-service sends a verify-email link. No JWT is issued until that link is opened.
// acceptedTerms is client-only consent (Terms + Privacy). It is not sent to the API body.
import { userFacingError } from '@/lib/errors/userFacingMessage'
import Link from 'next/link'
import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { Button } from '@/components/ui/Button'
import { Placeholders } from '@/lib/copy/placeholders'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { registerCustomer } from '@/lib/api'
import { passwordMeetsRequirements, trimPassword } from '@/lib/validation/password'
import {
  type SignUpFormData,
  type SignUpFormErrors,
  isSignUpFormValid,
  signUpFieldMaxLength,
  validateSignUpForm,
} from '@/lib/validation/signUp'
import { FormEvent, useState } from 'react'
import { useFormStarted } from '@/hooks/useFormStarted'

// All sign-up fields start empty. Terms checkbox starts unchecked and must be ticked to submit.
const initialForm: SignUpFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  acceptedTerms: false,
}

type SignUpFormProps = {
  // True inside AuthModal so the title uses h2 instead of h1.
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

// Creates a customer account and prompts email verification before any JWT is issued.
export default function SignUpForm({
  embedded = false,
  titleId,
  onSwitchToSignIn,
}: SignUpFormProps) {
  const [form, setForm] = useState<SignUpFormData>(initialForm)
  const [errors, setErrors] = useState<SignUpFormErrors>({})
  // Becomes true after first submit attempt so password checklist can show failures.
  const [passwordChecked, setPasswordChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  // Non-field API or server errors shown above the form.
  const [formError, setFormError] = useState('')
  // Set after successful registerCustomer, swaps form for "check your email" UI.
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null)
  // Submit stays disabled until the user has typed something.
  const { started, markStarted } = useFormStarted()

  // Sync input changes into form state and clear related errors.
  // markStarted here (not form onInput) so Playwright fill enables submit.
  function updateField(key: keyof SignUpFormData, value: string | boolean) {
    markStarted()
    setForm((previous) => ({ ...previous, [key]: value }))
    setFormError('')
    // Editing password clears the failure highlight until the next submit.
    if (key === 'password') {
      setPasswordChecked(false)
    }
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  // Form then validateSignUpForm (includes Terms) then registerCustomer. No JWT cookie yet.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')
    // First submit attempt unlocks red failure icons on PasswordRequirements.
    setPasswordChecked(true)

    // Leading and trailing spaces never ship. Trim only on submit, not while typing.
    const password = trimPassword(form.password)
    const payload = { ...form, password }
    if (password !== form.password) {
      setForm(payload)
    }

    const validationErrors = validateSignUpForm(payload)
    setErrors(validationErrors)

    // Rejects empty fields, weak password, and unchecked acceptedTerms.
    if (!isSignUpFormValid(payload)) {
      // Focus first invalid field, defaulting to password when the map is empty.
      const firstErrorField =
        (Object.keys(validationErrors)[0] as keyof SignUpFormData | undefined) ?? 'password'
      document.getElementById(`sign-up-${firstErrorField}`)?.focus()
      return
    }

    setLoading(true)

    try {
      // Gateway POST /auth/register then auth-service. Verification email only, no JWT.
      // Create customer only (auth-service rejects admin emails and never creates ADMIN).
      // acceptedTerms stays client-side. It is not included in this payload.
      const response = await registerCustomer({
        firstName: payload.firstName,
        lastName: payload.lastName,
        email: payload.email,
        password,
      })
      // User must open /verify-email?token= to get the HttpOnly cookie via /api/auth/verify-email.
      // Prefer the normalized email returned by auth-service when present.
      setRegisteredEmail(
        response.data?.email ?? payload.email.trim().toLowerCase(),
      )
    } catch (error) {
      const raw = error instanceof Error ? error.message : ''
      const message = userFacingError(
        error,
        'Could not create your account. Try again in a moment.',
      )

      // Duplicate email becomes a field error under the email input.
      if (/email already registered/i.test(raw || message)) {
        setErrors({ email: 'An account with this email already exists.' })
        document.getElementById('sign-up-email')?.focus()
      } else {
        setFormError(message.endsWith('.') ? message : `${message}.`)
      }
    } finally {
      setLoading(false)
    }
  }

  // Checklist plus red field state gate submit until password rules pass.
  const passwordInvalid = passwordChecked && !passwordMeetsRequirements(form.password)

  // h2 inside AuthModal so the page keeps a single h1. h1 on /sign-up.
  const TitleTag = embedded ? 'h2' : 'h1'

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <TitleTag id={titleId} className="sign-in-card__title font-display">
          Sign up
        </TitleTag>
        <p className="sign-in-card__lede">
          {registeredEmail
            ? 'Check your email to activate your account.'
            : 'Track commissions and shop orders.'}
        </p>
      </header>

      {registeredEmail ? (
        <>
          {/* Post-register success. No cookie yet. User verifies via email link. */}
          <p className="sign-in-card__footer" role="status">
            We sent a verification link to <strong>{registeredEmail}</strong>. Open it to
            confirm your email.
          </p>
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
        </>
      ) : (
      <form
        onSubmit={handleSubmit}
        className="sign-in-form"
        noValidate
        aria-busy={loading}
      >
        {formError ? (
          <p className="sign-in-error" role="alert" aria-live="assertive">
            {formError}
          </p>
        ) : null}

        <fieldset className="sign-in-form__fieldset" disabled={loading}>
          <div className="sign-in-form__fields">
            {/* Name row shares one row on wider viewports. */}
            <div className="sign-up-form__name-row">
              <Input
                id="sign-up-firstName"
                name="firstName"
                type="text"
                label="First name"
                required
                value={form.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                error={errors.firstName}
                autoComplete="given-name"
                placeholder={Placeholders.firstName}
                maxLength={signUpFieldMaxLength.firstName}
              />
              <Input
                id="sign-up-lastName"
                name="lastName"
                type="text"
                label="Last name"
                required
                value={form.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                error={errors.lastName}
                autoComplete="family-name"
                placeholder={Placeholders.lastName}
                maxLength={signUpFieldMaxLength.lastName}
              />
            </div>

            <Input
              id="sign-up-email"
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
              maxLength={signUpFieldMaxLength.email}
            />

            <PasswordInput
              id="sign-up-password"
              name="password"
              label="Password"
              required
              value={form.password}
              onChange={(event) => updateField('password', event.target.value)}
              invalid={passwordInvalid}
              error={errors.password}
              autoComplete="new-password"
              placeholder={Placeholders.password}
              maxLength={signUpFieldMaxLength.password}
            >
              {/* Live rules run in the browser before registerCustomer is called. */}
              <PasswordRequirements password={form.password} showFailures={passwordInvalid} />
            </PasswordInput>

            {/* Terms + Privacy checkbox. Client-only. validateSignUpForm rejects unchecked. */}
            <div className="sign-up-terms">
              <label className="sign-in-remember field-control" htmlFor="sign-up-acceptedTerms">
                <input
                  id="sign-up-acceptedTerms"
                  type="checkbox"
                  name="acceptedTerms"
                  checked={form.acceptedTerms}
                  onChange={(event) => updateField('acceptedTerms', event.target.checked)}
                  className="sign-in-remember__checkbox"
                  aria-invalid={errors.acceptedTerms ? true : undefined}
                  aria-describedby={errors.acceptedTerms ? 'sign-up-acceptedTerms-error' : undefined}
                />
                <span>
                  I agree to the{' '}
                  <Link href="/terms" className="sign-in-link" target="_blank" rel="noopener noreferrer">
                    Terms of Use
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="sign-in-link" target="_blank" rel="noopener noreferrer">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
              {errors.acceptedTerms ? (
                <p id="sign-up-acceptedTerms-error" className="form-field-error" role="alert">
                  <span className="form-field-error__icon" aria-hidden>
                    !
                  </span>
                  {errors.acceptedTerms}
                </p>
              ) : null}
            </div>
          </div>

          <div className="sign-in-form__actions">
            <Button
              type="submit"
              disabled={loading || !started}
              className="sign-in-form__submit w-full"
            >
              {loading ? 'Creating account…' : 'Create account'}
            </Button>
          </div>
        </fieldset>
      </form>
      )}

      {/* Switcher shown whenever onSwitchToSignIn is passed (modal and /sign-up). */}
      {!registeredEmail && onSwitchToSignIn ? (
        <p className="sign-in-card__footer">
          Already have an account?{' '}
          <button
            type="button"
            className="sign-in-link sign-in-link--emphasis field-control"
            onClick={onSwitchToSignIn}
          >
            Sign in
          </button>
        </p>
      ) : null}
    </div>
  )
}
