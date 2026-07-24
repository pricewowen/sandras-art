'use client'

// Edit form for customer accounts (ADMIN + SUPER_ADMIN).
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState, type ChangeEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { updateAdminCustomer } from '@/lib/api'
import { getJwtToken } from '@/lib/auth'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { validatePersonName } from '@/lib/validation/name'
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
  customer: AdminCustomer
  cancelHref?: string
}

const STATUS_OPTIONS = [
  { value: 'true', label: 'Enabled' },
  { value: 'false', label: 'Disabled' },
] as const

function fromCustomer(customer: AdminCustomer): CustomerFormValues {
  return {
    firstName: customer.firstName ?? '',
    lastName: customer.lastName ?? '',
    phone: customer.phone ?? '',
    addressLine1: customer.addressLine1 ?? '',
    addressLine2: customer.addressLine2 ?? '',
    enabled: customer.enabled,
  }
}

function normalize(values: CustomerFormValues): CustomerFormValues {
  return {
    ...values,
    firstName: values.firstName.trim(),
    lastName: values.lastName.trim(),
    phone: values.phone.trim(),
    addressLine1: values.addressLine1.trim(),
    addressLine2: values.addressLine2.trim(),
  }
}

function validate(values: CustomerFormValues): FieldErrors {
  const errors: FieldErrors = {}
  const firstName = validatePersonName(values.firstName, 'First name')
  if (firstName) errors.firstName = firstName
  const lastName = validatePersonName(values.lastName, 'Last name')
  if (lastName) errors.lastName = lastName
  if (values.phone.trim().length > FieldLimits.phone) {
    errors.phone = `Phone must be ${FieldLimits.phone} characters or fewer.`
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
  const baseline = useMemo(() => fromCustomer(customer), [customer])
  const [form, setForm] = useState<CustomerFormValues>(baseline)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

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

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const token = getJwtToken()
    if (!token) {
      router.replace('/sign-in')
      return
    }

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
      await updateAdminCustomer(token, customer.id, payload)
      setSaveSuccess(true)
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Could not save this customer.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <div className="studio-form-shell artwork-form-shell">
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
              <Input
                label="Email"
                name="email"
                id="customer-email"
                type="email"
                value={customer.email}
                disabled
                hint={customer.emailVerified ? 'Verified' : 'Unverified'}
              />
              <Input
                label="Phone"
                name="phone"
                id="customer-phone"
                value={form.phone}
                maxLength={FieldLimits.phone}
                error={errors.phone}
                onChange={(e) => setField('phone', e.target.value)}
              />
            </div>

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
