'use client'

// Studio settings: OpenRouter AI key and Instagram token. SUPER_ADMIN only (nav + middleware + API).
// Data hop: load status on mount then confirm dialog then update APIs then gateway then Key Vault.
// Desk AI assist is always shown when a key exists — no enable toggle.
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { PasswordInput } from '@/components/ui/PasswordInput'
import {
  AdminDeskLoadError,
  AdminDeskLoading,
} from '@/components/admin/AdminDeskLoadState'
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
import { getJwtToken, getUserRole, isSuperAdminRole } from '@/lib/auth'

type ConfirmKind = 'openrouter' | 'instagram' | null

const AI_MODEL_LABEL = 'openai/gpt-4o-mini'
const AI_MODEL_PLAIN = 'GPT-4o mini'
const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys'
const INSTAGRAM_TOKEN_URL = 'https://developers.facebook.com'

// Status line for vault/env secrets. Never shows the secret value.
function secretStatusLine(
  noun: string,
  configured: boolean,
  source: string | null | undefined,
): string {
  if (!configured) return `No ${noun} saved yet.`
  if (source === 'env') return `Saved in local env.`
  return `Saved in Key Vault.`
}

export default function StudioSettingsView() {
  const router = useRouter()
  const canEditAiKey = isSuperAdminRole(getUserRole(getJwtToken()))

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

  function onOpenRouterSubmit(event: FormEvent) {
    event.preventDefault()
    if (!canEditAiKey) return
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

  return (
    <div className="studio-settings">
      <header className="page-intro">
        <p className="subheading">Studio desk</p>
        <h1 className="page-intro__title font-display">Studio settings</h1>
        <p className="page-intro__lede">
          AI and Instagram keys for the desk and homepage. Secret values are never shown.
        </p>
      </header>

      {loading ? <AdminDeskLoading /> : null}

      {loadError ? (
        <AdminDeskLoadError message={loadError} onRetry={() => void load()} />
      ) : null}

      {!loading && !loadError ? (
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
                  {secretStatusLine(
                    'AI key',
                    Boolean(aiSettings?.configured),
                    aiSettings?.source,
                  )}
                </p>

                {canEditAiKey ? (
                  <>
                    <fieldset className="studio-form__fields" disabled={aiBusy}>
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
                  <p className="account-settings__hint">
                    Only a super admin can replace the AI key.
                  </p>
                )}
              </div>
            </form>
          </section>

          <section className="studio-form-shell account-settings-card">
            <form className="studio-form" onSubmit={onInstagramSubmit} noValidate>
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
                    type="submit"
                    variant="primary"
                    className="studio-form__submit"
                    disabled={igBusy || !instagramToken.trim()}
                  >
                    {igBusy ? 'Saving…' : 'Save Instagram token'}
                  </Button>
                  {igSettings?.configured ? (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={extendBusy || igBusy}
                      onClick={() => void onExtendInstagram()}
                    >
                      {extendBusy ? 'Renewing…' : 'Renew with Meta'}
                    </Button>
                  ) : null}
                </div>

                {igSuccess ? <FormSuccessCard title="Saved">{igSuccess}</FormSuccessCard> : null}
              </div>
            </form>
          </section>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmKind != null}
        title={
          confirmKind === 'openrouter'
            ? 'Replace the AI key?'
            : 'Replace the Instagram token?'
        }
        confirmLabel="Save"
        cancelLabel="Keep current"
        busy={aiBusy || igBusy}
        onCancel={() => {
          if (!aiBusy && !igBusy) setConfirmKind(null)
        }}
        onConfirm={() => void confirmSave()}
      >
        <p>
          {confirmKind === 'openrouter'
            ? 'This replaces the OpenRouter key in Key Vault used by desk AI help.'
            : 'This replaces the Instagram Graph token in Key Vault used on the homepage.'}
        </p>
      </ConfirmDialog>
    </div>
  )
}
