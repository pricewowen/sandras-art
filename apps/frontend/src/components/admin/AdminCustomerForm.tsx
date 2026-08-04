'use client'

// AdminCustomerForm module. See nearby helpers for data hops through the BFF and gateway.


import { userFacingError } from '@/lib/errors/userFacingMessage'

// Customer account detail for ADMIN and SUPER_ADMIN.
// Profile fields are read-only. Customers edit their own details in Account settings.
// Only account status (enabled / disabled) can be changed here via updateAdminCustomer.
// Data hop: Select then PATCH through BFF /api/v1 then gateway then auth-service then DB.
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FormEvent, useMemo, useState, type ChangeEvent } from 'react'

import {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Select } from '@/components/ui/Select'
import { updateAdminCustomer } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/format'
import type { AdminCustomer } from '@/types'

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

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

// AdminCustomerForm component or type for this screen.
export default function AdminCustomerForm({
  customer,
  cancelHref = '/admin/users',
}: AdminCustomerFormProps) {
  const router = useRouter()
  // Baseline enabled flag. Updates after a successful status PATCH.
  const [baselineEnabled, setBaselineEnabled] = useState(customer.enabled)
  const [enabled, setEnabled] = useState(customer.enabled)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Save stays disabled until status differs from the last saved value.
  const isDirty = enabled !== baselineEnabled

  // Read-only identity and contact for fulfillment context. No profile PATCH here.
  // Meta pairs at ≥640px: name, email/phone, address, then email/account status.
  const detailItems: AdminMetaItem[] = useMemo(
    () => [
      { label: 'First name', value: displayOrDash(customer.firstName) },
      { label: 'Last name', value: displayOrDash(customer.lastName) },
      { label: 'Email', value: displayOrDash(customer.email) },
      {
        label: 'Phone',
        value: customer.phone?.trim()
          ? formatPhoneNumber(customer.phone)
          : '—',
      },
      { label: 'Address line 1', value: displayOrDash(customer.addressLine1) },
      { label: 'Address line 2', value: displayOrDash(customer.addressLine2) },
      {
        label: 'Email status',
        value: customer.emailVerified ? 'Verified' : 'Unverified',
      },
      {
        label: 'Account status',
        value: baselineEnabled ? 'Enabled' : 'Disabled',
      },
    ],
    [customer, baselineEnabled],
  )

  // PATCH only the enabled flag. Profile stays customer-owned in Account settings.
  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isDirty) return

    setSubmitting(true)
    setFormError('')
    try {
      await updateAdminCustomer(customer.id, { enabled })
      setBaselineEnabled(enabled)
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
      setFormError(userFacingError(err, 'Could not update this account status.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <AdminResourceCard
        subheading="Details"
        title="Customer details"
        description="These details come from the customer’s account. They can update them in Account settings."
      >
        <AdminMetaList items={detailItems} />
      </AdminResourceCard>

      <div className="studio-form-shell artwork-form-shell">
        {/* Status is the only writable field on this page. */}
        <form
          className="studio-form"
          onSubmit={onSubmit}
          noValidate
          aria-busy={submitting}
        >
          <header className="studio-form__header">
            <p className="subheading">Status</p>
            <h2 className="studio-form__title font-display">Account status</h2>
            <p className="studio-form__description">
              Disabled accounts cannot sign in. Contact details stay on file.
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
            <Select
              label="Status"
              name="enabled"
              id="customer-enabled"
              value={enabled ? 'true' : 'false'}
              required
              options={[...STATUS_OPTIONS]}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => {
                setEnabled(e.target.value === 'true')
                if (formError) setFormError('')
                if (saveSuccess) setSaveSuccess(false)
              }}
            />
          </fieldset>

          <div className="studio-form__actions">
            <Button
              type="button"
              variant="secondary"
              href={cancelHref}
              className="studio-form__back"
            >
              Back
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={submitting || !isDirty}
              className="studio-form__submit"
            >
              {submitting ? 'Saving…' : 'Save status'}
            </Button>
          </div>

          {saveSuccess ? (
            <FormSuccessCard title="Status updated">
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
