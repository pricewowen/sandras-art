'use client'

// Studio settings: update AI and Instagram keys used by the desk and homepage.
// Data hop: load status on mount, then confirm before saving a new key.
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
import { clearJwtToken, getJwtToken } from '@/lib/auth'

type ConfirmKind = 'openrouter' | 'instagram' | null

// Matches artwork/commission AI_OPENROUTER_MODEL default (libs/common-ai).
const AI_MODEL_LABEL = 'openai/gpt-4o-mini'
const AI_MODEL_PLAIN = 'GPT-4o mini'
const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys'
const INSTAGRAM_TOKEN_URL = 'https://developers.facebook.com'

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

// Admin APIs never return the secret — only configured + a full mask.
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

  const [aiSettings, setAiSettings] = useState<AdminAiSettings | null>(null)
  const [igSettings, setIgSettings] = useState<AdminInstagramSettings | null>(null)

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

  const [confirmKind, setConfirmKind] = useState<ConfirmKind>(null)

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
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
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

  async function confirmSave() {
    const token = getJwtToken()
    if (!token || !confirmKind) return

    if (confirmKind === 'openrouter') {
      setAiBusy(true)
      setAiError('')
      try {
        const res = await updateAdminAiSettings(token, { apiKey: openRouterKey.trim() })
        setAiSettings(res.data)
        setOpenRouterKey('')
        setAiSuccess('AI key saved.')
      } catch (err) {
        if (err instanceof Error && err.message === 'Unauthorized') {
          clearJwtToken()
          router.replace('/sign-in')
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
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setIgError(err instanceof Error ? err.message : 'Could not save Instagram token.')
    } finally {
      setIgBusy(false)
      setConfirmKind(null)
    }
  }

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
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
        return
      }
      setAiError(err instanceof Error ? err.message : 'Could not update AI help setting.')
    } finally {
      setEnabledBusy(false)
    }
  }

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
      if (err instanceof Error && err.message === 'Unauthorized') {
        clearJwtToken()
        router.replace('/sign-in')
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
