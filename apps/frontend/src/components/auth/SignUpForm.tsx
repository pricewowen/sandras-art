'use client'

import FormStableBody from '@/components/ui/FormStableBody'
import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  type SignUpFormData,
  type SignUpFormErrors,
  isSignUpFormValid,
  passwordMeetsRequirements,
  validateSignUpField,
  validateSignUpForm,
} from '@/lib/validation/signUp'
import { FormEvent, useState } from 'react'

const initialForm: SignUpFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
}

/** Tallest field-error copy used only to size the stable form body. */
const SIGN_UP_SIZE_ERRORS: SignUpFormErrors = {
  firstName: 'First name is required.',
  lastName: 'Last name is required.',
  email: 'Enter a valid email address.',
}

type SignUpFormProps = {
  embedded?: boolean
  titleId?: string
  onSwitchToSignIn?: () => void
}

export default function SignUpForm({
  embedded = false,
  titleId,
  onSwitchToSignIn,
}: SignUpFormProps) {
  const [form, setForm] = useState<SignUpFormData>(initialForm)
  const [errors, setErrors] = useState<SignUpFormErrors>({})
  const [passwordChecked, setPasswordChecked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [infoMessage, setInfoMessage] = useState('')

  function updateField(key: keyof SignUpFormData, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setInfoMessage('')
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function validateFieldOnBlur(key: keyof SignUpFormData) {
    if (key === 'password') {
      setPasswordChecked(true)
    }

    const message = validateSignUpField(key, form[key])
    setErrors((previous) => {
      const next = { ...previous }
      if (message) next[key] = message
      else delete next[key]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setInfoMessage('')
    setPasswordChecked(true)

    const validationErrors = validateSignUpForm(form)
    setErrors(validationErrors)

    if (!isSignUpFormValid(form)) {
      const firstErrorField =
        (Object.keys(validationErrors)[0] as keyof SignUpFormData | undefined) ?? 'password'
      document.getElementById(`sign-up-${firstErrorField}`)?.focus()
      return
    }

    setLoading(true)
    // Account registration ships in a later sprint.
    await new Promise((resolve) => setTimeout(resolve, 400))
    setInfoMessage('Account creation is coming soon. Please sign in if you already have an account.')
    setLoading(false)
  }

  const passwordInvalid = passwordChecked && !passwordMeetsRequirements(form.password)

  const TitleTag = embedded ? 'h2' : 'h1'

  return (
    <div className="sign-in-card">
      <header className="sign-in-card__header">
        <p className="subheading">Account</p>
        <TitleTag id={titleId} className="sign-in-card__title font-display">
          Sign up
        </TitleTag>
        <p className="sign-in-card__lede">Create an account to track commissions and orders.</p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
        {infoMessage ? (
          <p className="sign-in-success" role="status" aria-live="polite">
            {infoMessage}
          </p>
        ) : null}

        <fieldset className="sign-in-form__fieldset" disabled={loading}>
          <FormStableBody
            sizer={
              <>
                <div className="sign-in-form__fields">
                  <div className="sign-up-form__name-row">
                    <Input
                      id="sign-up-sizer-firstName"
                      type="text"
                      label="First name"
                      required
                      value=""
                      error={SIGN_UP_SIZE_ERRORS.firstName}
                      readOnly
                      tabIndex={-1}
                      placeholder="First name"
                    />
                    <Input
                      id="sign-up-sizer-lastName"
                      type="text"
                      label="Last name"
                      required
                      value=""
                      error={SIGN_UP_SIZE_ERRORS.lastName}
                      readOnly
                      tabIndex={-1}
                      placeholder="Last name"
                    />
                  </div>

                  <Input
                    id="sign-up-sizer-email"
                    type="email"
                    label="Email"
                    required
                    value=""
                    error={SIGN_UP_SIZE_ERRORS.email}
                    readOnly
                    tabIndex={-1}
                    placeholder="you@example.com"
                  />

                  <PasswordInput
                    id="sign-up-sizer-password"
                    label="Password"
                    required
                    value=""
                    readOnly
                    tabIndex={-1}
                    placeholder="Create a password"
                  >
                    <PasswordRequirements password="" showFailures={false} />
                  </PasswordInput>
                </div>
                <div className="sign-in-form__actions">
                  <div className="btn-pill btn-pill--primary sign-in-form__submit w-full" aria-hidden>
                    Create account
                  </div>
                </div>
              </>
            }
          >
            <div className="sign-in-form__fields">
              <div className="sign-up-form__name-row">
                <Input
                  id="sign-up-firstName"
                  name="firstName"
                  type="text"
                  label="First name"
                  required
                  value={form.firstName}
                  onChange={(event) => updateField('firstName', event.target.value)}
                  onBlur={() => validateFieldOnBlur('firstName')}
                  error={errors.firstName}
                  autoComplete="given-name"
                  placeholder="First name"
                />
                <Input
                  id="sign-up-lastName"
                  name="lastName"
                  type="text"
                  label="Last name"
                  required
                  value={form.lastName}
                  onChange={(event) => updateField('lastName', event.target.value)}
                  onBlur={() => validateFieldOnBlur('lastName')}
                  error={errors.lastName}
                  autoComplete="family-name"
                  placeholder="Last name"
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
                onBlur={() => validateFieldOnBlur('email')}
                error={errors.email}
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
              />

              <PasswordInput
                id="sign-up-password"
                name="password"
                label="Password"
                required
                value={form.password}
                onChange={(event) => updateField('password', event.target.value)}
                onBlur={() => validateFieldOnBlur('password')}
                invalid={passwordInvalid}
                autoComplete="new-password"
                placeholder="Create a password"
              >
                <PasswordRequirements password={form.password} showFailures={passwordInvalid} />
              </PasswordInput>
            </div>

            <div className="sign-in-form__actions">
              <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
                {loading ? 'Creating account…' : 'Create account'}
              </Button>
            </div>
          </FormStableBody>
        </fieldset>
      </form>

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
    </div>
  )
}
