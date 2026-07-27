'use client'

// Studio settings: update AI and Instagram keys used by the desk and homepage.
// Data hop: load status on mount then confirm dialog then update APIs in api.ts then gateway then Key Vault.
// AI assist drafts on artwork and commission forms never auto-save. This page only stores keys and the enabled flag.
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  extendAdminInstagramToken,
  getAdminAiSettings,
  getAdminInstagramSettings,
  updateAdminAiSettings,
  updateAdminInstagramSettings,
  type AdminAiSettings,
  type AdminInstagramSettings,
} from '@/lib/api'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtToken } from '@/lib/auth'

type ConfirmKind = 'openrouter' | 'instagram' | null

// Matches artwork and commission AI_OPENROUTER_MODEL default in libs/common-ai.
const AI_MODEL_LABEL = 'openai/gpt-4o-mini'
const AI_MODEL_PLAIN = 'GPT-4o mini'
const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys'
const INSTAGRAM_TOKEN_URL = 'https://developers.facebook.com'

// Format Key Vault expiry for the Instagram token status line.
function formatExpiry(expiresAt: string | null | undefined): string | null {
  if (!expiresAt?.trim()) return null
  try {
    const d = new Date(expiresAt)
    if (Number.isNaN(d.getTime())) return expiresAt
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
  } catch {
    return expiresAt
  }
}

// Admin APIs never return the secret. They only return configured plus a full mask.
function currentKeyLine(
  noun: string,
  configured: boolean,
  masked: string | null | undefined,
): string {
  if (!configured) return `No ${noun} saved yet.`
  return masked?.trim()
    ? `Current ${noun}: ${masked}`
    : `A ${noun} is saved (value is hidden).`
}

export default function StudioSettingsView() {
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  // Masked status from gateway GETs. Secrets never land in React state from the server.
  const [aiSettings, setAiSettings] = useState<AdminAiSettings | null>(null)
  const [igSettings, setIgSettings] = useState<AdminInstagramSettings | null>(null)

  // Local paste fields. Cleared after a successful save so the secret is not left on screen.
  const [openRouterKey, setOpenRouterKey] = useState('')
  const [instagramToken, setInstagramToken] = useState('')

  const [aiError, setAiError] = useState('')
  const [aiSuccess, setAiSuccess] = useState<string | null>(null)
  const [aiBusy, setAiBusy] = useState(false)

  const [igError, setIgError] = useState('')
  const [igSuccess, setIgSuccess] = useState<string | null>(null)
  const [igBusy, setIgBusy] = useState(false)
  const [extendBusy, setExtendBusy] = useState(false)
  const [enabledBusy, setEnabledBusy] = useState(false)

  // Confirm dialog picks which secret replace path runs on Save.
  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null)

  // Parallel GETs for AI and Instagram status. Soft-fail load becomes loadError with retry.
  const load = useCallback(async () => {
    const token = getJwtToken()
    if (!token) {
      router.replace('/sign-in')
      return
    }
    setLoading(true)
    setLoadError('')
    try {
      const [aiRes, igRes] = await Promise.all([
        getAdminAiSettings(token),
        getAdminInstagramSettings(token),
      ])
      setAiSettings(aiRes.data)
      setIgSettings(igRes.data)
    } catch (err) {
      // JWT 401 clears session then goes to sign-in.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setLoadError(
        err instanceof Error ? err.message : 'Studio settings could not be loaded.',
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void load()
  }, [load])

  // Form submit only opens confirm. The real PATCH waits for ConfirmDialog.
  function onOpenRouterSubmit(event: FormEvent) {
    event.preventDefault()
    setAiError('')
    setAiSuccess(null)
    if (!openRouterKey.trim()) {
      setAiError('Paste your AI key to continue.')
      return
    }
    setConfirmKind('openrouter')
  }

  function onInstagramSubmit(event: FormEvent) {
    event.preventDefault()
    setIgError('')
    setIgSuccess(null)
    if (!instagramToken.trim()) {
      setIgError('Paste your Instagram token to continue.')
      return
    }
    setConfirmKind('instagram')
  }

  // Confirm then updateAdminAiSettings or updateAdminInstagramSettings then Key Vault.
  async function confirmSave() {
    const token = getJwtToken()
    if (!token || !confirmKind) return

    if (confirmKind === 'openrouter') {
      setAiBusy(true)
      setAiError('')
      try {
        // api.ts then gateway then auth or studio settings service stores the key in Key Vault.
        const res = await updateAdminAiSettings(token, { apiKey: openRouterKey.trim() })
        setAiSettings(res.data)
        setOpenRouterKey('')
        setAiSuccess('AI key saved.')
      } catch (err) {
        if (
          handleUnauthorizedError(err, {
            clearSession: true,
            onCleared: () => router.replace('/sign-in'),
          })
        ) {
          return
        }
        setAiError(err instanceof Error ? err.message : 'Could not save AI key.')
      } finally {
        setAiBusy(false)
        setConfirmKind(null)
      }
      return
    }

    setIgBusy(true)
    setIgError('')
    try {
      const res = await updateAdminInstagramSettings(token, instagramToken.trim())
      setIgSettings(res.data)
      setInstagramToken('')
      setIgSuccess('Instagram token saved.')
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setIgError(err instanceof Error ? err.message : 'Could not save Instagram token.')
    } finally {
      setIgBusy(false)
      setConfirmKind(null)
    }
  }

  // Enabled flag turns desk AI buttons on or off without replacing the key.
  async function onToggleAiEnabled(next: boolean) {
    const token = getJwtToken()
    if (!token) return
    setEnabledBusy(true)
    setAiError('')
    setAiSuccess(null)
    try {
      const res = await updateAdminAiSettings(token, { enabled: next })
      setAiSettings(res.data)
      setAiSuccess(next ? 'AI help turned on.' : 'AI help turned off.')
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setAiError(err instanceof Error ? err.message : 'Could not update AI help setting.')
    } finally {
      setEnabledBusy(false)
    }
  }

  // Extend renews the Graph token via Facebook without pasting a new value.
  async function onExtendInstagram() {
    const token = getJwtToken()
    if (!token) return
    setExtendBusy(true)
    setIgError('')
    setIgSuccess(null)
    try {
      const res = await extendAdminInstagramToken(token)
      setIgSettings(res.data)
      setIgSuccess('Instagram token renewed.')
    } catch (err) {
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setIgError(
        err instanceof Error ? err.message : 'Could not renew Instagram token.',
      )
    } finally {
      setExtendBusy(false)
    }
  }

  if (loading) {
    return <p className="admin-empty">Loading…</p>
  }

  // Soft-fail load shows retry. Secrets stay out of this error path.
  if (loadError) {
    return (
      <div className="studio-settings">
        <header className="page-intro">
          <p className="subheading">Studio desk</p>
          <h1 className="page-intro__title font-display">Studio settings</h1>
        </header>
        <p className="form-field-error" role="alert">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          <span>{loadError}</span>
        </p>
        <Button type="button" variant="secondary" size="compact" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    )
  }

  const igExpiryLabel = formatExpiry(igSettings?.expiresAt)

  return (
    <div className="studio-settings">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Studio settings</h1>
        <p className="page-intro__lede">
          AI and Instagram keys for the desk and homepage. Secrets stay masked in Key Vault.
        </p>
      </header>

      <div className="studio-settings__grid">
        {/* OpenRouter key powers desk AI assist. Drafts on forms still never auto-save. */}
        <section className="studio-form-shell account-settings-card">
          <form className="studio-form" onSubmit={onOpenRouterSubmit} noValidate>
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

              <p className="account-settings__hint">
                {currentKeyLine(
                  'AI key',
                  Boolean(aiSettings?.configured),
                  aiSettings?.maskedKey,
                )}
              </p>

              {/* Toggle writes enabled only. It does not replace the stored key. */}
              <label className="sign-in-remember studio-settings__toggle">
                <input
                  type="checkbox"
                  className="sign-in-remember__checkbox"
                  checked={Boolean(aiSettings?.enabled)}
                  disabled={enabledBusy || aiBusy}
                  onChange={(e) => void onToggleAiEnabled(e.target.checked)}
                />
                <span>Enable AI help on the desk</span>
              </label>

              <fieldset className="studio-form__fields" disabled={aiBusy || enabledBusy}>
                <PasswordInput
                  label="New AI key"
                  name="openRouterKey"
                  id="studio-openrouter-key"
                  autoComplete="off"
                  placeholder="Paste OpenRouter API key"
                  value={openRouterKey}
                  onChange={(e) => {
                    setOpenRouterKey(e.target.value)
                    setAiError('')
                    setAiSuccess(null)
                  }}
                  error={aiError || undefined}
                />
              </fieldset>

              <div className="studio-form__actions studio-form__actions--end">
                <Button
                  type="submit"
                  variant="primary"
                  size="compact"
                  className="studio-form__submit"
                  disabled={aiBusy || !openRouterKey.trim()}
                >
                  {aiBusy ? 'Saving…' : 'Save key'}
                </Button>
              </div>

              {aiSuccess ? (
                <FormSuccessCard title="Saved">{aiSuccess}</FormSuccessCard>
              ) : null}
            </div>
          </form>
        </section>

        {/* Instagram token feeds the homepage From the studio strip. */}
        <section className="studio-form-shell account-settings-card">
          <form className="studio-form" onSubmit={onInstagramSubmit} noValidate>
            <div className="account-settings-card__body">
              <header className="studio-form__header">
                <p className="subheading">Homepage</p>
                <h2 className="studio-form__title font-display">Instagram Graph token</h2>
                <p className="studio-form__description">
                  Instagram Graph API access token for the homepage “From the studio” feed
                  (@sandraarmstrong_art). Renew before it expires.
                </p>
                <p className="studio-form__description">
                  <a
                    href={INSTAGRAM_TOKEN_URL}
                    className="sign-in-link"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Get an Instagram API token
                  </a>
                </p>
              </header>

              <div className="studio-settings__status">
                <p className="account-settings__hint">
                  {currentKeyLine(
                    'Instagram token',
                    Boolean(igSettings?.configured),
                    igSettings?.maskedToken,
                  )}
                </p>
                {igExpiryLabel ? (
                  <p className="account-settings__hint">Expires {igExpiryLabel}</p>
                ) : igSettings?.configured ? (
                  <p className="account-settings__hint">
                    Expiry unknown. Renew now or paste a new token.
                  </p>
                ) : null}
                {igSettings?.refreshRecommended ? (
                  <p className="form-field-error" role="status">
                    <span className="form-field-error__icon" aria-hidden>
                      !
                    </span>
                    <span>Renew soon so the homepage feed keeps working.</span>
                  </p>
                ) : null}
              </div>

              <fieldset className="studio-form__fields" disabled={igBusy || extendBusy}>
                <PasswordInput
                  label="New Instagram token"
                  name="instagramToken"
                  id="studio-instagram-token"
                  autoComplete="off"
                  placeholder="Paste Instagram Graph token"
                  value={instagramToken}
                  onChange={(e) => {
                    setInstagramToken(e.target.value)
                    setIgError('')
                    setIgSuccess(null)
                  }}
                  error={igError || undefined}
                />
              </fieldset>

              <div className="studio-form__actions studio-settings__actions">
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  disabled={!igSettings?.configured || igBusy || extendBusy}
                  onClick={() => void onExtendInstagram()}
                >
                  {extendBusy ? 'Renewing…' : 'Renew token'}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="compact"
                  className="studio-form__submit"
                  disabled={igBusy || extendBusy || !instagramToken.trim()}
                >
                  {igBusy ? 'Saving…' : 'Save token'}
                </Button>
              </div>

              {igSuccess ? (
                <FormSuccessCard title="Saved">{igSuccess}</FormSuccessCard>
              ) : null}
            </div>
          </form>
        </section>
      </div>

      {/* Confirm then confirmSave writes the pasted secret through the gateway. */}
      <ConfirmDialog
        open={confirmKind !== null}
        title={confirmKind === 'openrouter' ? 'Replace AI key?' : 'Replace Instagram token?'}
        confirmLabel="Save"
        cancelLabel="Cancel"
        busy={aiBusy || igBusy}
        onCancel={() => setConfirmKind(null)}
        onConfirm={() => void confirmSave()}
      >
        <p>
          {confirmKind === 'openrouter'
            ? 'The desk will use this key for AI suggestions right away.'
            : 'The homepage will use this token for the Instagram feed right away.'}
        </p>
      </ConfirmDialog>
    </div>
  )
}
