// Instagram token section of Studio settings. Feeds the homepage Instagram strip.
// Parent StudioSettingsView owns BFF session loads, confirm save, and Meta renew.
// Status shows configured and source only. The secret value is never returned to the browser.
import { FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Placeholders } from '@/lib/copy/placeholders'
import type { AdminInstagramSettings } from '@/lib/api'

const INSTAGRAM_TOKEN_URL = 'https://developers.facebook.com'

// Status line for vault or env secrets. Never shows the secret value.
// configured and source come from the BFF settings status endpoint.
function secretStatusLine(
  noun: string,
  configured: boolean,
  source: string | null | undefined,
): string {
  if (!configured) return `No ${noun} saved yet.`
  if (source === 'env') return `Saved in local env.`
  return `Saved in Key Vault.`
}

type StudioInstagramPanelProps = {
  igSettings: AdminInstagramSettings | null
  instagramToken: string
  onInstagramTokenChange: (value: string) => void
  igError: string
  igSuccess: string | null
  igBusy: boolean
  extendBusy: boolean
  onSubmit: (event: FormEvent) => void
  onExtend: () => void
}

export default function StudioInstagramPanel({
  igSettings,
  instagramToken,
  onInstagramTokenChange,
  igError,
  igSuccess,
  igBusy,
  extendBusy,
  onSubmit,
  onExtend,
}: StudioInstagramPanelProps) {
  // Presentational only. Parent opens ConfirmDialog then POSTs through the BFF to Key Vault.
  return (
    <section className="studio-form-shell account-settings-card">
      <form className="studio-form" onSubmit={onSubmit} noValidate>
        <div className="account-settings-card__body">
          <header className="studio-form__header">
            <p className="subheading">Homepage</p>
            <h2 className="studio-form__title font-display">Instagram token</h2>
            <p className="studio-form__description">
              Long-lived Graph token for the homepage Instagram strip.
            </p>
            <p className="studio-form__description">
              <a
                href={INSTAGRAM_TOKEN_URL}
                className="sign-in-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Meta developer tools
              </a>
            </p>
          </header>

          {/* Status only. Secret value is never returned from getAdminInstagramSettings. */}
          <div className="studio-settings__status">
            <p className="account-settings__hint">
              {secretStatusLine(
                'Instagram token',
                Boolean(igSettings?.configured),
                igSettings?.source,
              )}
            </p>
            {igSettings?.configured ? (
              <p className="account-settings__hint">
                Rotate every 60 days so the homepage feed keeps working.
              </p>
            ) : null}
          </div>

          {/* Paste field. Submit goes to parent onSubmit then ConfirmDialog then BFF save. */}
          <fieldset className="studio-form__fields" disabled={igBusy || extendBusy}>
            <PasswordInput
              label="New Instagram token"
              name="instagramToken"
              id="studio-instagram-token"
              autoComplete="off"
              placeholder={Placeholders.studioSecret}
              value={instagramToken}
              onChange={(e) => onInstagramTokenChange(e.target.value)}
              error={igError || undefined}
            />
          </fieldset>

          <div className="studio-form__actions studio-settings__actions">
            <Button
              type="submit"
              variant="primary"
              className="studio-form__submit"
              disabled={igBusy || !instagramToken.trim()}
            >
              {igBusy ? 'Saving…' : 'Save Instagram token'}
            </Button>
            {igSettings?.configured ? (
              // Renew asks Meta to extend the stored token without pasting a new secret.
              <Button
                type="button"
                variant="secondary"
                disabled={extendBusy || igBusy}
                onClick={onExtend}
              >
                {extendBusy ? 'Renewing…' : 'Renew with Meta'}
              </Button>
            ) : null}
          </div>

          {igSuccess ? <FormSuccessCard title="Saved">{igSuccess}</FormSuccessCard> : null}
        </div>
      </form>
    </section>
  )
}
