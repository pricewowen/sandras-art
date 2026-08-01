'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Staff account detail for SUPER_ADMIN after create.
// Profile fields are read-only. Staff update their own details in Account settings.
// Only account status (enabled / disabled) can be changed here via updateAdminUser.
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
import { updateAdminUser } from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/format'
import type { Admin } from '@/types'

type AdminStaffDetailFormProps = {
  // Loaded staff row from the admin detail page (gateway GET).
  admin: Admin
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

function roleLabel(role: Admin['role']): string {
  return role === 'SUPER_ADMIN' ? 'Super admin' : 'Admin'
}

export default function AdminStaffDetailForm({
  admin,
  cancelHref = '/admin/users',
}: AdminStaffDetailFormProps) {
  const router = useRouter()
  // Baseline enabled flag. Updates after a successful status PATCH.
  const [baselineEnabled, setBaselineEnabled] = useState(admin.enabled)
  const [enabled, setEnabled] = useState(admin.enabled)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Save stays disabled until status differs from the last saved value.
  const isDirty = enabled !== baselineEnabled

  // Read-only identity and contact. No profile PATCH here.
  const detailItems: AdminMetaItem[] = useMemo(
    () => [
      { label: 'First name', value: displayOrDash(admin.firstName) },
      { label: 'Last name', value: displayOrDash(admin.lastName) },
      { label: 'Email', value: displayOrDash(admin.email) },
      {
        label: 'Phone',
        value: admin.phone?.trim() ? formatPhoneNumber(admin.phone) : '—',
      },
      { label: 'Role', value: roleLabel(admin.role) },
    ],
    [admin],
  )

  // PATCH only the enabled flag. Profile stays staff-owned in Account settings.
  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!isDirty) return

    setSubmitting(true)
    setFormError('')
    try {
      await updateAdminUser(admin.id, { enabled })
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
        title="Admin details"
        description="These details come from the admin’s account. They can update them in Account settings."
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
              id="admin-enabled"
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
