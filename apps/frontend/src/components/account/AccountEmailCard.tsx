'use client'

// Presentational email-change card. Parent AccountSettingsView owns field state and submit.
// Submit path: form then parent onSubmit then requestEmailChange in api.ts.
// Auth goes as HttpOnly cookie via BFF, not a browser Bearer header.
import { FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { Placeholders } from '@/lib/copy/placeholders'

export type EmailChangeFieldKey = 'emailChangePassword' | 'newEmail'

type AccountEmailCardProps = {
  emailChangePassword: string
  newEmail: string
  errors: Partial<Record<EmailChangeFieldKey, string>>
  busy: boolean
  // True when either field has text so the submit button can enable.
  dirty: boolean
  successMessage: string | null
  onFieldChange: (key: EmailChangeFieldKey, value: string) => void
  onSubmit: (event: FormEvent) => void
}

export default function AccountEmailCard({
  emailChangePassword,
  newEmail,
  errors,
  busy,
  dirty,
  successMessage,
  onFieldChange,
  onSubmit,
}: AccountEmailCardProps) {
  return (
    <div className="studio-form-shell account-settings-card account-settings-card--email">
      {/* Email stays unchanged until the user clicks the emailed confirmation link. */}
      <form className="studio-form" onSubmit={onSubmit} noValidate aria-busy={busy}>
        <div className="account-settings-card__body">
          <header className="studio-form__header">
            <p className="subheading">Email</p>
            <h2 className="studio-form__title font-display">Change email</h2>
            <p className="studio-form__description">
              Confirm with your password. We&apos;ll email a link to the new address.
            </p>
          </header>

          {/* Fields disable while requestEmailChange is in flight. */}
          <fieldset className="studio-form__fields" disabled={busy}>
            {/* Current password proves ownership before auth-service queues the change. */}
            <PasswordInput
              label="Current password"
              name="emailChangePassword"
              value={emailChangePassword}
              autoComplete="current-password"
              required
              maxLength={FieldLimits.passwordMax}
              error={errors.emailChangePassword}
              onChange={(event) => onFieldChange('emailChangePassword', event.target.value)}
            />
            {/* New address receives the confirmation email. Not written to the profile until confirm. */}
            <Input
              label="New email"
              name="newEmail"
              type="email"
              value={newEmail}
              maxLength={FieldLimits.email}
              required
              autoComplete="email"
              inputMode="email"
              placeholder={Placeholders.email}
              error={errors.newEmail}
              onChange={(event) => onFieldChange('newEmail', event.target.value)}
            />
          </fieldset>

          <div className="studio-form__actions studio-form__actions--end">
            {/* Disabled until dirty so empty submits never hit the API. */}
            <Button
              type="submit"
              variant="primary"
              disabled={busy || !dirty}
              className="studio-form__submit"
            >
              {busy ? 'Sending…' : 'Send confirmation'}
            </Button>
          </div>

          {/* Success copy comes from auth-service via requestEmailChange message. */}
          {successMessage ? (
            <FormSuccessCard title="Confirmation sent" detail={successMessage} />
          ) : null}
        </div>
      </form>
    </div>
  )
}
