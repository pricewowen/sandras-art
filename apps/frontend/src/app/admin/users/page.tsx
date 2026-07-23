'use client'

// Admin user management. Super admin JWT for list, create, and enable or disable.
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'

import { AdminResourceCard } from '@/components/admin/AdminResourceDetail'
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { createAdminUser, getAdminUsers, updateAdminUser } from '@/lib/api'
import { clearJwtToken, getJwtToken } from '@/lib/auth'
import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { Placeholders } from '@/lib/copy/placeholders'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import {
  isValidNewPassword,
  passwordMeetsRequirements,
  validateNewPassword,
} from '@/lib/validation/password'
import { isValidEmail } from '@/lib/validation/email'
import {
  formatPhoneNumber,
  isCompletePhoneNumber,
} from '@/lib/formatPhoneNumber'
import type { Admin } from '@/types'

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
]

// Visual role chip on each admin row from auth gateway record.
function AdminRoleBadge({ role }: { role: Admin['role'] }) {
  const isSuper = role === 'SUPER_ADMIN'
  return (
    <span
      className={
        isSuper
          ? 'admin-role-badge admin-role-badge--super'
          : 'admin-role-badge admin-role-badge--admin'
      }
    >
      {isSuper ? 'Super Admin' : 'Admin'}
    </span>
  )
}

export default function AdminUsersPage() {
  const router = useRouter()
  const [admins, setAdmins] = useState<Admin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordChecked, setPasswordChecked] = useState(false)
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<'ADMIN' | 'SUPER_ADMIN'>('ADMIN')

  const loadAdmins = useCallback(async () => {
    const token = getJwtToken()
    if (!token) return

    setLoading(true)
    setError('')
    try {
      // GET admin users through auth gateway. Requires super admin JWT.
      const response = await getAdminUsers(token)
      setAdmins(response.data ?? [])
    } catch (err) {
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setError('Unable to load admin accounts.')
      setAdmins([])
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void loadAdmins()
  }, [loadAdmins])

  function resetForm() {
    setFirstName('')
    setLastName('')
    setEmail('')
    setPassword('')
    setPasswordChecked(false)
    setPhone('')
    setRole('ADMIN')
    setFormError('')
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const token = getJwtToken()
    if (!token) return

    setSubmitting(true)
    try {
      // Client-side validation before POST createAdminUser to auth gateway.
      const firstErr = validatePersonName(firstName, 'First name')
      if (firstErr) throw new Error(firstErr)
      const lastErr = validatePersonName(lastName, 'Last name')
      if (lastErr) throw new Error(lastErr)
      if (!email.trim() || !isValidEmail(email)) {
        throw new Error('Enter a valid email address.')
      }
      if (email.trim().length > FieldLimits.email) {
        throw new Error(`Email must be ${FieldLimits.email} characters or fewer.`)
      }
      if (!isCompletePhoneNumber(phone)) {
        throw new Error('Enter a 10-digit phone number.')
      }
      const pwdErr = validateNewPassword(password)
      if (pwdErr) throw new Error(pwdErr)
      setPasswordChecked(true)
      if (!isValidNewPassword(password)) {
        return
      }

      await createAdminUser(token, {
        firstName: normalizePersonName(firstName),
        lastName: normalizePersonName(lastName),
        email: email.trim().toLowerCase(),
        password,
        phone: formatPhoneNumber(phone),
        role,
      })
      resetForm()
      setShowForm(false)
      // Reload list so new admin appears without full page refresh.
      await loadAdmins()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create admin')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggleEnabled(admin: Admin) {
    const token = getJwtToken()
    if (!token) return

    try {
      // PATCH enabled flag through auth gateway updateAdminUser.
      await updateAdminUser(token, admin.id, { enabled: !admin.enabled })
      await loadAdmins()
    } catch {
      setError('Failed to update admin account.')
    }
  }

  return (
    <div className="admin-browse-page">
      <header className="page-intro admin-browse-page__intro">
        <p className="subheading">Studio desk</p>
        <div className="admin-browse-page__title-row">
          <h1 className="page-intro__title font-display">Admin users</h1>
          <Button
            type="button"
            className="admin-browse-page__add"
            onClick={() => {
              if (showForm) {
                resetForm()
                setShowForm(false)
              } else {
                setShowForm(true)
              }
            }}
          >
            {showForm ? 'Cancel' : 'Add admin'}
          </Button>
        </div>
        <p className="page-intro__lede">
          Create and manage desk accounts. Super admins only.
        </p>
      </header>

      {error ? (
        <p className="form-field-error" role="alert" aria-live="polite">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          <span>{error}</span>
        </p>
      ) : null}

      {showForm ? (
        <AdminResourceCard
          title="Create admin"
          description="New admins can sign in with this password."
          footer={
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={() => {
                  resetForm()
                  setShowForm(false)
                }}
              >
                Cancel
              </Button>
              <Button type="submit" form="admin-users-create" disabled={submitting}>
                {submitting ? 'Creating…' : 'Create admin'}
              </Button>
            </>
          }
        >
          <form id="admin-users-create" className="studio-form" onSubmit={handleCreate} noValidate>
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
                  value={firstName}
                  placeholder={Placeholders.firstName}
                  required
                  autoComplete="given-name"
                  maxLength={FieldLimits.name}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  label="Last name"
                  name="lastName"
                  id="admin-last-name"
                  value={lastName}
                  placeholder={Placeholders.lastName}
                  required
                  autoComplete="family-name"
                  maxLength={FieldLimits.name}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>

              <div className="studio-form__grid studio-form__grid--2">
                <Input
                  label="Email"
                  name="email"
                  id="admin-email"
                  type="email"
                  placeholder={Placeholders.email}
                  value={email}
                  required
                  autoComplete="email"
                  inputMode="email"
                  maxLength={FieldLimits.email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Input
                  label="Phone"
                  name="phone"
                  id="admin-phone"
                  type="tel"
                  placeholder={Placeholders.phone}
                  value={phone}
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={FieldLimits.phoneDisplay}
                  onChange={(e) => setPhone(formatPhoneNumber(e.target.value))}
                />
              </div>

              <div className="studio-form__grid studio-form__grid--2">
                <PasswordInput
                  label="Password"
                  name="password"
                  id="admin-password"
                  value={password}
                  required
                  autoComplete="new-password"
                  maxLength={FieldLimits.passwordMax}
                  invalid={passwordChecked && !passwordMeetsRequirements(password)}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setPasswordChecked(false)
                  }}
                >
                  <PasswordRequirements
                    password={password}
                    showFailures={passwordChecked && !passwordMeetsRequirements(password)}
                  />
                </PasswordInput>
                <Select
                  label="Role"
                  name="role"
                  id="admin-role"
                  value={role}
                  placeholder={Placeholders.selectRole}
                  required
                  options={ROLE_OPTIONS}
                  onChange={(e) =>
                    setRole(e.target.value as 'ADMIN' | 'SUPER_ADMIN')
                  }
                />
              </div>
            </fieldset>
          </form>
        </AdminResourceCard>
      ) : null}

      {loading ? (
        <p className="admin-empty">Loading…</p>
      ) : admins.length === 0 && !error ? (
        <p className="admin-empty">No admin accounts found.</p>
      ) : (
        <ul className="admin-desk-list">
          {admins.map((admin) => (
            <li key={admin.id} className="admin-desk-row admin-desk-row--plain">
              <div className="admin-desk-row__meta">
                <div className="admin-desk-row__primary">
                  <p className="admin-desk-row__title font-display">
                    {[admin.firstName, admin.lastName].filter(Boolean).join(' ') || admin.email}
                  </p>
                  <p className="admin-desk-row__detail">
                    {[admin.email, admin.phone].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
              <div className="admin-desk-row__actions">
                <AdminRoleBadge role={admin.role} />
                <AdminStatusBadge
                  label={admin.enabled ? 'Enabled' : 'Disabled'}
                  pip={admin.enabled ? 'complete' : 'cancelled'}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => handleToggleEnabled(admin)}
                >
                  {admin.enabled ? 'Disable' : 'Enable'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
