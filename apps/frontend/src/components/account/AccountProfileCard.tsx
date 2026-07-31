'use client'

// Presentational profile card. Parent AccountSettingsView owns state and updateAuthMe.
// Submit path: form then parent onSubmit then updateAuthMe in api.ts.
// Auth goes as HttpOnly cookie via BFF, not a browser Bearer header.
// admin=true hides address lines and requires phone. Customer layout includes optional address.
import { FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { Placeholders } from '@/lib/copy/placeholders'

export type ProfileFieldKey = 'firstName' | 'lastName' | 'phone' | 'addressLine1' | 'addressLine2'

type AccountProfileCardProps = {
  // From getAuthMe role. Drives address visibility and phone requiredness.
  admin: boolean
  // Read-only display. Email changes go through AccountEmailCard instead.
  email: string
  firstName: string
  lastName: string
  phone: string
  addressLine1: string
  addressLine2: string
  errors: Partial<Record<ProfileFieldKey, string>>
  busy: boolean
  // From useFormStarted. Save stays disabled until the user edits a field.
  started: boolean
  successMessage: string | null
  onMarkStarted: () => void
  onFieldChange: (key: ProfileFieldKey, value: string) => void
  onSubmit: (event: FormEvent) => void
}

export default function AccountProfileCard({
  admin,
  email,
  firstName,
  lastName,
  phone,
  addressLine1,
  addressLine2,
  errors,
  busy,
  started,
  successMessage,
  onMarkStarted,
  onFieldChange,
  onSubmit,
}: AccountProfileCardProps) {
  return (
    <div className="studio-form-shell account-settings-card account-settings-card--profile">
      {/* Profile PATCH goes to auth-service. Email field here is display-only. */}
      <form
        className="studio-form"
        onSubmit={onSubmit}
        // onInput flips started so Save enables after the first edit.
        onInput={onMarkStarted}
        noValidate
        aria-busy={busy}
      >
        <div className="account-settings-card__body">
          <header className="studio-form__header">
            <p className="subheading">Details</p>
            <h2 className="studio-form__title font-display">
              {admin ? 'Account settings' : 'Edit profile'}
            </h2>
            <p className="studio-form__description">
              {admin
                ? 'Update your name and phone.'
                : 'Update your name, phone, and address.'}
            </p>
          </header>

          {/* Fields disable while updateAuthMe is in flight. */}
          <fieldset className="studio-form__fields" disabled={busy}>
            <div className="studio-form__grid studio-form__grid--2">
              <Input
                label="First name"
                name="firstName"
                value={firstName}
                maxLength={FieldLimits.name}
                required
                autoComplete="given-name"
                placeholder={Placeholders.firstName}
                error={errors.firstName}
                onChange={(event) => onFieldChange('firstName', event.target.value)}
              />
              <Input
                label="Last name"
                name="lastName"
                value={lastName}
                maxLength={FieldLimits.name}
                required
                autoComplete="family-name"
                placeholder={Placeholders.lastName}
                error={errors.lastName}
                onChange={(event) => onFieldChange('lastName', event.target.value)}
              />
            </div>

            <div className="studio-form__grid studio-form__grid--2">
              {/* Email is not editable here. Change flow uses requestEmailChange. */}
              <Input
                label="Email"
                name="email"
                id="account-email"
                type="email"
                value={email}
                readOnly
                disabled
                autoComplete="email"
              />
              {/* Admin must supply a complete phone. Customers may leave it blank. */}
              <Input
                label="Phone"
                name="phone"
                type="tel"
                value={phone}
                maxLength={FieldLimits.phoneDisplay}
                required={admin}
                autoComplete="tel"
                inputMode="tel"
                placeholder={Placeholders.phone}
                error={errors.phone}
                onChange={(event) => onFieldChange('phone', event.target.value)}
              />
            </div>

            {/* Address is customer-only. Admin updateAuthMe payload omits these keys. */}
            {!admin ? (
              <div className="studio-form__grid studio-form__grid--2">
                <Input
                  label="Address line 1"
                  name="addressLine1"
                  value={addressLine1}
                  maxLength={FieldLimits.addressLine}
                  autoComplete="address-line1"
                  placeholder={Placeholders.addressLine1}
                  error={errors.addressLine1}
                  onChange={(event) => onFieldChange('addressLine1', event.target.value)}
                />
                <Input
                  label="Address line 2"
                  name="addressLine2"
                  value={addressLine2}
                  maxLength={FieldLimits.addressLine}
                  autoComplete="address-line2"
                  placeholder={Placeholders.addressLine2}
                  error={errors.addressLine2}
                  onChange={(event) => onFieldChange('addressLine2', event.target.value)}
                />
              </div>
            ) : null}
          </fieldset>

          <div className="studio-form__actions studio-form__actions--end">
            {/* Save stays off until started so an untouched load never PATCHes. */}
            <Button
              type="submit"
              variant="primary"
              disabled={busy || !started}
              className="studio-form__submit"
            >
              {busy ? 'Saving…' : 'Save profile'}
            </Button>
          </div>

          {successMessage ? <FormSuccessCard title={successMessage} /> : null}
        </div>
      </form>
    </div>
  )
}
