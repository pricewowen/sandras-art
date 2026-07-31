'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Create form for desk staff accounts (SUPER_ADMIN only routes).
// After create, the detail page is view-only with status toggle — same pattern as customers.
// Data hop: form then validate then createAdminUser through BFF /api/v1 then gateway then auth-service then DB.
// BFF session cookie carries the super-admin JWT. Browser never reads document.cookie for the token.
// Create sets an initial password. Later password changes use Account settings or reset email.
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState } from 'react'

import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { createAdminUser } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import { Placeholders } from '@/lib/copy/placeholders'
import { isValidEmail } from '@/lib/validation/email'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import { formatPhoneNumber, isCompletePhoneNumber } from '@/lib/format'
import {
  passwordMeetsRequirements,
  trimPassword,
  validateNewPassword,
} from '@/lib/validation/password'
import type { CreateAdminRequest } from '@/types'

type AdminStaffFormValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
}

type FieldErrors = Partial<Record<keyof AdminStaffFormValues, string>>

type AdminStaffFormProps = {
  cancelHref?: string
}

function emptyValues(): AdminStaffFormValues {
  return {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  }
}

// Trim and normalize before dirty check and before the gateway payload.
function normalize(values: AdminStaffFormValues): AdminStaffFormValues {
  return {
    ...values,
    firstName: normalizePersonName(values.firstName),
    lastName: normalizePersonName(values.lastName),
    email: values.email.trim(),
    phone: values.phone.trim(),
    // Leading and trailing spaces never ship on create. Trim only when normalizing for submit.
    password: trimPassword(values.password),
  }
}

function validate(values: AdminStaffFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const firstName = validatePersonName(values.firstName, 'First name')
  if (firstName) errors.firstName = firstName
  const lastName = validatePersonName(values.lastName, 'Last name')
  if (lastName) errors.lastName = lastName

  if (!values.email.trim()) errors.email = 'Email is required.'
  else if (values.email.trim().length > FieldLimits.email) {
    errors.email = `Email must be ${FieldLimits.email} characters or fewer.`
  } else if (!isValidEmail(values.email)) {
    errors.email = 'Enter a valid email address.'
  }

  const passwordError = validateNewPassword(values.password)
  if (passwordError) errors.password = passwordError

  if (!values.phone.trim()) errors.phone = 'Phone is required.'
  // Staff accounts always need ten digits. Partial masks fail before createAdminUser POST.
  else if (!isCompletePhoneNumber(values.phone)) {
    errors.phone = 'Enter a 10-digit phone number.'
  } else if (values.phone.trim().length > FieldLimits.phone) {
    errors.phone = `Phone must be ${FieldLimits.phone} characters or fewer.`
  }

  return errors
}

export default function AdminStaffForm({
  cancelHref = '/admin/users',
}: AdminStaffFormProps) {
  const router = useRouter()
  const baseline = useMemo(() => emptyValues(), [])
  const [form, setForm] = useState<AdminStaffFormValues>(baseline)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // Flips true on create submit so PasswordRequirements can show failures.
  const [passwordChecked, setPasswordChecked] = useState(false)

  // Dirty when any create field has content beyond the empty baseline.
  const isDirty = useMemo(() => {
    const left = normalize(form)
    const right = normalize(baseline)
    if (left.firstName !== right.firstName) return true
    if (left.lastName !== right.lastName) return true
    if (left.email !== right.email) return true
    if (left.phone !== right.phone) return true
    if (form.password.trim()) return true
    return false
  }, [baseline, form])

  function setField<K extends keyof AdminStaffFormValues>(
    key: K,
    value: AdminStaffFormValues[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (formError) setFormError('')
  }

  // Validate then createAdminUser. BFF session 401 clears the cookie.
  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setPasswordChecked(true)
    // Normalize first so create password drops leading/trailing spaces before rules and API.
    const values = normalize(form)
    if (values.password !== form.password) {
      setForm((previous) => ({ ...previous, password: values.password }))
    }
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    // Extra gate so checklist failures block even when string errors are empty.
    if (!passwordMeetsRequirements(values.password)) return

    setSubmitting(true)
    setFormError('')
    try {
      const payload: CreateAdminRequest = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: 'ADMIN',
      }
      const res = await createAdminUser(payload)
      // After create, open the view-only detail page so the super admin can review status.
      router.push(`/admin/users/admin/${res.data.id}`)
    } catch (err) {
      // Expired BFF session or missing SUPER_ADMIN role clears cookie then unauthorized.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
      setFormError(userFacingError(err, 'Could not save this admin.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <div className="studio-form-shell artwork-form-shell">
        {/* SUPER_ADMIN JWT required. createAdminUser goes through BFF. */}
        <form
          className="studio-form"
          onSubmit={onSubmit}
          noValidate
          aria-busy={submitting}
        >
          <header className="studio-form__header">
            <p className="subheading">Users</p>
            <h2 className="studio-form__title font-display">New admin</h2>
            <p className="studio-form__description">
              Create a desk account. They can sign in after you save.
            </p>
          </header>

          {formError ? (
            <p className="form-field-error" role="alert" aria-live="polite">
              <span className="form-field-error__icon" aria-hidden>
                !
              </span>
              <span>{formError}</span>
            </p>
          ) : null}

          <fieldset className="studio-form__fields" disabled={submitting}>
            <div className="studio-form__grid studio-form__grid--2">
              <Input
                label="First name"
                name="firstName"
                id="admin-first-name"
                value={form.firstName}
                required
                maxLength={FieldLimits.name}
                placeholder={Placeholders.firstName}
                error={errors.firstName}
                onChange={(e) => setField('firstName', e.target.value)}
              />
              <Input
                label="Last name"
                name="lastName"
                id="admin-last-name"
                value={form.lastName}
                required
                maxLength={FieldLimits.name}
                placeholder={Placeholders.lastName}
                error={errors.lastName}
                onChange={(e) => setField('lastName', e.target.value)}
              />
            </div>

            <div className="studio-form__grid studio-form__grid--2">
              <Input
                label="Email"
                name="email"
                id="admin-email"
                type="email"
                value={form.email}
                required
                maxLength={FieldLimits.email}
                placeholder={Placeholders.email}
                error={errors.email}
                onChange={(e) => setField('email', e.target.value)}
              />
              {/* Staff phone is required on create. Display mask applied on change. */}
              <Input
                label="Phone"
                name="phone"
                id="admin-phone"
                value={form.phone}
                required
                maxLength={FieldLimits.phoneDisplay}
                placeholder={Placeholders.phone}
                error={errors.phone}
                onChange={(e) => setField('phone', formatPhoneNumber(e.target.value))}
              />
            </div>

            {/* Initial password is create-only. Later changes use Account settings. */}
            <PasswordInput
              label="Password"
              name="password"
              id="admin-password"
              value={form.password}
              required
              autoComplete="new-password"
              maxLength={FieldLimits.passwordMax}
              invalid={
                !errors.password
                && passwordChecked
                && !passwordMeetsRequirements(form.password)
              }
              error={errors.password}
              onChange={(e) => {
                setField('password', e.target.value)
                setPasswordChecked(false)
              }}
            >
              <PasswordRequirements
                password={form.password}
                showFailures={
                  passwordChecked && !passwordMeetsRequirements(form.password)
                }
              />
            </PasswordInput>
          </fieldset>

          <div className="studio-form__actions">
            <Button
              type="button"
              variant="secondary"
              href={cancelHref}
              className="studio-form__back"
            >
              Cancel
            </Button>
            {/* Save gray until dirty. Create role is always ADMIN in the payload. */}
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || !isDirty}
              className="studio-form__submit"
            >
              {submitting ? 'Saving…' : 'Add admin'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
