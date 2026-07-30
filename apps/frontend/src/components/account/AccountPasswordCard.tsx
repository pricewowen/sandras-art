'use client'

// Presentational password card. Parent AccountSettingsView owns state and changeAuthPassword.
// Submit path: form then parent onSubmit then changeAuthPassword in api.ts.
// Auth goes as HttpOnly cookie via BFF, not a browser Bearer header. Session cookie stays the same after success.
import { FormEvent } from 'react'

import PasswordRequirements from '@/components/auth/PasswordRequirements'
import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { passwordMeetsRequirements } from '@/lib/validation/password'
import { FieldLimits } from '@/lib/validation/fieldLimits'

export type PasswordFieldKey = 'currentPassword' | 'newPassword'

type AccountPasswordCardProps = {
  currentPassword: string
  newPassword: string
  errors: Partial<Record<PasswordFieldKey, string>>
  busy: boolean
  // True when either field has text so the submit button can enable.
  dirty: boolean
  // True once the user has attempted a submit, so PasswordRequirements can show failures.
  checked: boolean
  successMessage: string | null
  onFieldChange: (key: PasswordFieldKey, value: string) => void
  onSubmit: (event: FormEvent) => void
}

export default function AccountPasswordCard({
  currentPassword,
  newPassword,
  errors,
  busy,
  dirty,
  checked,
  successMessage,
  onFieldChange,
  onSubmit,
}: AccountPasswordCardProps) {
  return (
    <div className="studio-form-shell account-settings-card account-settings-card--password">
      {/* Credentials update in auth-service. This card never touches the HttpOnly jwt cookie itself. */}
      <form className="studio-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
        <div className="account-settings-card__body">
          <header className="studio-form__header">
            <p className="subheading">Password</p>
            <h2 className="studio-form__title font-display">Change password</h2>
            <p className="studio-form__description">
              Confirm with your current password, then choose a new one.
            </p>
          </header>

          {/* Fields disable while changeAuthPassword is in flight. */}
          <fieldset className="studio-form__fields" disabled={busy}>
            {/* Current password is verified server-side before the new hash is written. */}
            <PasswordInput
              label="Current password"
              name="currentPassword"
              value={currentPassword}
              autoComplete="current-password"
              required
              maxLength={FieldLimits.passwordMax}
              error={errors.currentPassword}
              onChange={(event) => onFieldChange('currentPassword', event.target.value)}
            />
            {/* invalid marks the control when checked and rules fail, even without a field error string. */}
            <PasswordInput
              label="New password"
              name="newPassword"
              value={newPassword}
              autoComplete="new-password"
              required
              maxLength={FieldLimits.passwordMax}
              error={errors.newPassword}
              invalid={
                !errors.newPassword && checked && !passwordMeetsRequirements(newPassword)
              }
              onChange={(event) => onFieldChange('newPassword', event.target.value)}
            >
              {/* showFailures waits for a submit attempt so typing alone stays quiet. */}
              <PasswordRequirements
                password={newPassword}
                showFailures={checked && !passwordMeetsRequirements(newPassword)}
              />
            </PasswordInput>
          </fieldset>

          <div className="studio-form__actions studio-form__actions--end">
            {/* Disabled until dirty so empty submits never hit the API. */}
            <Button
              type="submit"
              variant="primary"
              disabled={busy || !dirty}
              className="studio-form__submit"
            >
              {busy ? 'Updating…' : 'Update password'}
            </Button>
          </div>

          {successMessage ? <FormSuccessCard title={successMessage} /> : null}
        </div>
      </form>
    </div>
  )
}
