'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Edit form for customer accounts (ADMIN and SUPER_ADMIN).
// Data hop: form fields then validate then updateAdminCustomer through BFF /api/v1 then gateway then auth-service then DB.
// BFF session cookie carries the admin JWT. Browser never reads document.cookie for the token.
// Email stays read-only here. Status Enabled or Disabled maps to the enabled flag on the user row.
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState, type ChangeEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { updateAdminCustomer } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import { formatPhoneNumber, isCompletePhoneNumber } from '@/lib/format'
import type { AdminCustomer, UpdateAdminCustomerRequest } from '@/types'

type CustomerFormValues = {
  firstName: string
  lastName: string
  phone: string
  addressLine1: string
  addressLine2: string
  enabled: boolean
}

type FieldErrors = Partial<Record<keyof CustomerFormValues, string>>

type AdminCustomerFormProps = {
  // Loaded customer row from the users detail page (gateway GET).
  customer: AdminCustomer
  // After save success, Back to users uses this href.
  cancelHref?: string
}

const STATUS_OPTIONS = [
  { value: 'true', label: 'Enabled' },
  { value: 'false', label: 'Disabled' },
] as const

// Seed editable fields from the loaded AdminCustomer DTO.
function fromCustomer(customer: AdminCustomer): CustomerFormValues {
  return {
    firstName: customer.firstName ?? '',
    lastName: customer.lastName ?? '',
    phone: customer.phone ? formatPhoneNumber(customer.phone) : '',
    addressLine1: customer.addressLine1 ?? '',
    addressLine2: customer.addressLine2 ?? '',
    enabled: customer.enabled,
  }
}

// Trim and normalize names before dirty check and before the PATCH payload.
function normalize(values: CustomerFormValues): CustomerFormValues {
  return {
    ...values,
    firstName: normalizePersonName(values.firstName),
    lastName: normalizePersonName(values.lastName),
    phone: values.phone.trim(),
    addressLine1: values.addressLine1.trim(),
    addressLine2: values.addressLine2.trim(),
  }
}

// Client validation only. Gateway and auth-service re-check on save.
function validate(values: CustomerFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const firstName = validatePersonName(values.firstName, 'First name')
  if (firstName) errors.firstName = firstName
  const lastName = validatePersonName(values.lastName, 'Last name')
  if (lastName) errors.lastName = lastName
  // Phone is optional for customers, but a partial number is rejected.
  if (values.phone.trim()) {
    if (!isCompletePhoneNumber(values.phone)) {
      errors.phone = 'Enter a 10-digit phone number.'
    } else if (values.phone.trim().length > FieldLimits.phone) {
      errors.phone = `Phone must be ${FieldLimits.phone} characters or fewer.`
    }
  }
  if (values.addressLine1.trim().length > FieldLimits.addressLine) {
    errors.addressLine1 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
  }
  if (values.addressLine2.trim().length > FieldLimits.addressLine) {
    errors.addressLine2 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
  }
  return errors
}

export default function AdminCustomerForm({
  customer,
  cancelHref = '/admin/users',
}: AdminCustomerFormProps) {
  const router = useRouter()
  // Baseline is the last loaded server snapshot used for dirty detection.
  const baseline = useMemo(() => fromCustomer(customer), [customer])
  const [form, setForm] = useState<CustomerFormValues>(baseline)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Save stays disabled until a normalized field differs from baseline.
  const isDirty = useMemo(() => {
    const left = normalize(form)
    const right = normalize(baseline)
    return (
      left.firstName !== right.firstName ||
      left.lastName !== right.lastName ||
      left.phone !== right.phone ||
      left.addressLine1 !== right.addressLine1 ||
      left.addressLine2 !== right.addressLine2 ||
      left.enabled !== right.enabled
    )
  }, [baseline, form])

  // Update one field and clear its field error plus any form-level banner.
  function setField<K extends keyof CustomerFormValues>(
    key: K,
    value: CustomerFormValues[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => {
      if (!prev[key]) return prev
      const next = { ...prev }
      delete next[key]
      return next
    })
    if (formError) setFormError('')
    if (saveSuccess) setSaveSuccess(false)
  }

  // Validate then PATCH via updateAdminCustomer. BFF session 401 clears the cookie.
  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setFormError('')
    try {
      const values = normalize(form)
      const payload: UpdateAdminCustomerRequest = {
        firstName: values.firstName,
        lastName: values.lastName,
        phone: values.phone,
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2,
        enabled: values.enabled,
      }
      await updateAdminCustomer(customer.id, payload)
      setSaveSuccess(true)
    } catch (err) {
      // Expired or forbidden BFF session clears cookie then goes to unauthorized.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/unauthorized'),
        })
      ) {
        return
      }
      setFormError(
        userFacingError(err, 'Could not save this customer.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <div className="studio-form-shell artwork-form-shell">
        {/* noValidate keeps browser native checks out. Client validate then PATCH runs instead. */}
        <form
          className="studio-form"
          onSubmit={onSubmit}
          noValidate
          aria-busy={submitting}
        >
          <header className="studio-form__header">
            <p className="subheading">Users</p>
            <h2 className="studio-form__title font-display">Customer details</h2>
            <p className="studio-form__description">
              Update contact details and account status for this customer.
            </p>
          </header>

          {/* Soft form banner after a failed updateAdminCustomer call. */}
          {formError ? (
            <p className="form-field-error" role="alert" aria-live="polite">
              <span className="form-field-error__icon" aria-hidden>
                !
              </span>
              <span>{formError}</span>
            </p>
          ) : null}

          {/* Fields disabled while the admin JWT PATCH is in flight. */}
          <fieldset className="studio-form__fields" disabled={submitting}>
            <div className="studio-form__grid studio-form__grid--2">
              <Input
                label="First name"
                name="firstName"
                id="customer-first-name"
                value={form.firstName}
                required
                maxLength={FieldLimits.name}
                error={errors.firstName}
                onChange={(e) => setField('firstName', e.target.value)}
              />
              <Input
                label="Last name"
                name="lastName"
                id="customer-last-name"
                value={form.lastName}
                required
                maxLength={FieldLimits.name}
                error={errors.lastName}
                onChange={(e) => setField('lastName', e.target.value)}
              />
            </div>

            <div className="studio-form__grid studio-form__grid--2">
              {/* Email is identity. Changes go through the customer email-change flow. */}
              <Input
                label="Email"
                name="email"
                id="customer-email"
                type="email"
                value={customer.email}
                disabled
                hint={customer.emailVerified ? 'Verified' : 'Unverified'}
              />
              {/* Display mask on change. Complete ten digits required only when non-empty. */}
              <Input
                label="Phone"
                name="phone"
                id="customer-phone"
                value={form.phone}
                maxLength={FieldLimits.phoneDisplay}
                error={errors.phone}
                onChange={(e) => setField('phone', formatPhoneNumber(e.target.value))}
              />
            </div>

            {/* Optional address lines. Used later for drop-off fulfillment on orders. */}
            <Input
              label="Address line 1"
              name="addressLine1"
              id="customer-address-1"
              value={form.addressLine1}
              maxLength={FieldLimits.addressLine}
              error={errors.addressLine1}
              onChange={(e) => setField('addressLine1', e.target.value)}
            />
            <Input
              label="Address line 2"
              name="addressLine2"
              id="customer-address-2"
              value={form.addressLine2}
              maxLength={FieldLimits.addressLine}
              error={errors.addressLine2}
              onChange={(e) => setField('addressLine2', e.target.value)}
            />

            {/* Disabled accounts cannot sign in. Value becomes enabled on the user row. */}
            <Select
              label="Status"
              name="enabled"
              id="customer-enabled"
              value={form.enabled ? 'true' : 'false'}
              required
              options={[...STATUS_OPTIONS]}
              onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                setField('enabled', e.target.value === 'true')
              }
            />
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
            {/* Save stays gray until a normalized field differs from the loaded baseline. */}
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || !isDirty}
              className="studio-form__submit"
            >
              {submitting ? 'Saving…' : 'Save changes'}
            </Button>
          </div>

          {saveSuccess ? (
            <FormSuccessCard title="Customer saved">
              <p>
                <Link href={cancelHref}>Back to users</Link>
              </p>
            </FormSuccessCard>
          ) : null}
        </form>
      </div>
    </div>
  )
}
