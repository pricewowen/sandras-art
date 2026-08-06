// OpenRouter AI key section of Studio settings. SUPER_ADMIN only (nav + middleware + API).
// Parent StudioSettingsView owns BFF session loads and confirm then save to Key Vault.
// Desk AI assist shows whenever a key exists. There is no separate enable toggle.
// The key only unlocks draft endpoints. AI suggestions never auto-save form fields.
import { FormEvent } from 'react'

import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { Placeholders } from '@/lib/copy/placeholders'
import type { AdminAiSettings } from '@/lib/api'

const AI_MODEL_LABEL = 'openai/gpt-4o-mini'
const AI_MODEL_PLAIN = 'GPT-4o mini'
const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys'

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

type StudioAiKeyPanelProps = {
  canEditAiKey: boolean
  aiSettings: AdminAiSettings | null
  openRouterKey: string
  onOpenRouterKeyChange: (value: string) => void
  aiError: string
  aiSuccess: string | null
  aiBusy: boolean
  onSubmit: (event: FormEvent) => void
}

export default function StudioAiKeyPanel({
  canEditAiKey,
  aiSettings,
  openRouterKey,
  onOpenRouterKeyChange,
  aiError,
  aiSuccess,
  aiBusy,
  onSubmit,
}: StudioAiKeyPanelProps) {
  // Presentational only. Parent gates SUPER_ADMIN, confirm, and BFF Key Vault save.
  return (
    <section className="studio-form-shell account-settings-card">
      <form className="studio-form" onSubmit={onSubmit} noValidate>
        <div className="account-settings-card__body">
          <header className="studio-form__header">
            <p className="subheading">AI help</p>
            <h2 className="studio-form__title font-display">OpenRouter AI key</h2>
            <p className="studio-form__description">
              Powers listing and request suggestions on the desk through OpenRouter,
              using the {AI_MODEL_PLAIN} model ({AI_MODEL_LABEL}).
            </p>
            <p className="studio-form__description">
              <a
                href={OPENROUTER_KEYS_URL}
                className="sign-in-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Get an OpenRouter API key
              </a>
            </p>
          </header>

          {/* Status only. Secret value is never returned from getAdminAiSettings. */}
          <p className="account-settings__hint">
            {secretStatusLine(
              'AI key',
              Boolean(aiSettings?.configured),
              aiSettings?.source,
            )}
          </p>

          {canEditAiKey ? (
            <>
              {/* Paste field. Submit goes to parent then ConfirmDialog then updateAdminAiSettings. */}
              <fieldset className="studio-form__fields" disabled={aiBusy}>
                <PasswordInput
                  label="New AI key"
                  name="openRouterKey"
                  id="studio-openrouter-key"
                  autoComplete="off"
                  placeholder={Placeholders.studioSecret}
                  value={openRouterKey}
                  onChange={(e) => onOpenRouterKeyChange(e.target.value)}
                  error={aiError || undefined}
                />
              </fieldset>

              <div className="studio-form__actions studio-settings__actions">
                <Button
                  type="submit"
                  variant="primary"
                  className="studio-form__submit"
                  disabled={aiBusy || !openRouterKey.trim()}
                >
                  {aiBusy ? 'Saving…' : 'Save AI key'}
                </Button>
              </div>

              {aiSuccess ? (
                <FormSuccessCard title="Saved">{aiSuccess}</FormSuccessCard>
              ) : null}
            </>
          ) : (
            // ADMIN JWT can view status. Only SUPER_ADMIN can replace the key.
            <p className="account-settings__hint">
              Only a super admin can replace the AI key.
            </p>
          )}
        </div>
      </form>
    </section>
  )
}
