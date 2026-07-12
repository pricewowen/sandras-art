'use client'

import FormStableBody from '@/components/ui/FormStableBody'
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

/** Tallest field-error copy used only to size the stable form body. */
const SIGN_IN_SIZE_ERRORS = {
  email: 'Invalid email or password.',
  password: 'Password must be at least 8 characters.',
} as const

type SignInFormProps = {
  embedded?: boolean
  titleId?: string
  onSwitchToSignUp?: () => void
  onSuccess?: () => void
}

function SignInActions({
  rememberMe,
  onRememberMeChange,
  loading,
}: {
  rememberMe?: boolean
  onRememberMeChange?: (checked: boolean) => void
  loading?: boolean
}) {
  const isSizer = onRememberMeChange == null

  return (
    <div className="sign-in-form__actions">
      <div className="sign-in-form__utilities">
        <label className="sign-in-remember field-control">
          <input
            type="checkbox"
            name={isSizer ? undefined : 'remember'}
            checked={rememberMe ?? false}
            onChange={
              onRememberMeChange
                ? (event) => onRememberMeChange(event.target.checked)
                : undefined
            }
            readOnly={isSizer}
            tabIndex={isSizer ? -1 : undefined}
            className="sign-in-remember__checkbox"
          />
          <span>Remember me</span>
        </label>
        <button type="button" className="sign-in-link field-control" tabIndex={isSizer ? -1 : undefined}>
          Forgot your password?
        </button>
      </div>

      {isSizer ? (
        <div className="btn-pill btn-pill--primary sign-in-form__submit w-full" aria-hidden>
          Sign in
        </div>
      ) : (
        <Button type="submit" disabled={loading} className="sign-in-form__submit w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
      )}
    </div>
  )
}

function SignInFields({
  idPrefix,
  form,
  errors,
  onEmailChange,
  onPasswordChange,
}: {
  idPrefix: string
  form: SignInFormData
  errors: SignInFormErrors
  onEmailChange?: (value: string) => void
  onPasswordChange?: (value: string) => void
}) {
  const isSizer = !onEmailChange

  return (
    <div className="sign-in-form__fields">
      <Input
        id={`${idPrefix}-email`}
        name={isSizer ? undefined : 'email'}
        type="email"
        label="Email"
        required
        value={form.email}
        onChange={onEmailChange ? (event) => onEmailChange(event.target.value) : undefined}
        error={errors.email}
        autoComplete={isSizer ? 'off' : 'email'}
        inputMode="email"
        placeholder="you@example.com"
        readOnly={isSizer}
        tabIndex={isSizer ? -1 : undefined}
      />

      <PasswordInput
        id={`${idPrefix}-password`}
        name={isSizer ? undefined : 'password'}
        label="Password"
        required
        value={form.password}
        onChange={onPasswordChange ? (event) => onPasswordChange(event.target.value) : undefined}
        error={errors.password}
        autoComplete={isSizer ? 'off' : 'current-password'}
        placeholder="Enter your password"
        readOnly={isSizer}
        tabIndex={isSizer ? -1 : undefined}
      />
    </div>
  )
}

export default function SignInForm({
  embedded = false,
  titleId,
  onSwitchToSignUp,
  onSuccess,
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
    } catch {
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
        <p className="sign-in-card__lede">Sign in to access your account.</p>
      </header>

      <form onSubmit={handleSubmit} className="sign-in-form" noValidate aria-busy={loading}>
        <fieldset className="sign-in-form__fieldset" disabled={loading}>
          <FormStableBody
            sizer={
              <>
                <SignInFields
                  idPrefix="sign-in-sizer"
                  form={initialForm}
                  errors={SIGN_IN_SIZE_ERRORS}
                />
                <SignInActions />
              </>
            }
          >
            <SignInFields
              idPrefix="sign-in"
              form={form}
              errors={errors}
              onEmailChange={(value) => updateField('email', value)}
              onPasswordChange={(value) => updateField('password', value)}
            />

            <SignInActions
              rememberMe={rememberMe}
              onRememberMeChange={setRememberMe}
              loading={loading}
            />
          </FormStableBody>
        </fieldset>
      </form>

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
    </div>
  )
}
