'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Studio settings: OpenRouter AI key and Instagram token. SUPER_ADMIN only (nav + middleware + API).
// Data hop: BFF session cookie then /api/v1 then gateway then Key Vault or env status.
// Load status on mount. Confirm dialog then updateAdminAiSettings or updateAdminInstagramSettings.
// Desk AI assist shows whenever a key exists. There is no separate enable toggle.
// Saving a key here does not auto-run desk AI drafts. Those stay preview only until Apply.
import { FormEvent, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import ConfirmDialog from '@/components/ui/ConfirmDialog'
import { AdminDeskLoadError } from '@/components/admin/AdminDeskLoadState'
import { AdminSettingsSkeleton } from '@/components/admin/AdminDeskSkeletons'
import StudioAiKeyPanel from '@/components/admin/StudioAiKeyPanel'
import StudioInstagramPanel from '@/components/admin/StudioInstagramPanel'
import {
  extendAdminInstagramToken,
  getAdminAiSettings,
  getAdminInstagramSettings,
  updateAdminAiSettings,
  updateAdminInstagramSettings,
  type AdminAiSettings,
  type AdminInstagramSettings,
} from '@/lib/api'
import { useAuth } from '@/hooks/useAuth'
import { handleUnauthorizedError, isSuperAdminRole } from '@/lib/auth'

type ConfirmKind = 'openrouter' | 'instagram' | null

export default function StudioSettingsView() {
  const router = useRouter()
  const { role } = useAuth()
  const canEditAiKey = isSuperAdminRole(role)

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

  // Parallel BFF status reads on mount. Requires admin JWT via AuthGate above this page.
  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      // Parallel BFF status reads. Secret values are never returned, only configured and source.
      const [aiRes, igRes] = await Promise.all([
        getAdminAiSettings(),
        getAdminInstagramSettings(),
      ])
      setAiSettings(aiRes.data)
      setIgSettings(igRes.data)
    } catch (err) {
      // 401 clears the BFF session cookie then goes to sign-in.
      if (
        handleUnauthorizedError(err, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setLoadError(
        userFacingError(err, 'Studio settings could not be loaded.'),
      )
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    void load()
  }, [load])

  // Local draft only. Confirm dialog opens before any Key Vault write.
  function handleOpenRouterKeyChange(value: string) {
    setOpenRouterKey(value)
    setAiError('')
    setAiSuccess(null)
  }

  function handleInstagramTokenChange(value: string) {
    setInstagramToken(value)
    setIgError('')
    setIgSuccess(null)
  }

  // SUPER_ADMIN only. Opens ConfirmDialog when paste field is non-empty.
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

  // Any admin can replace Instagram. Confirm then updateAdminInstagramSettings.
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
    if (!confirmKind) return

    if (confirmKind === 'openrouter') {
      setAiBusy(true)
      setAiError('')
      try {
        // Confirm then updateAdminAiSettings through BFF then gateway then Key Vault.
        const res = await updateAdminAiSettings({ apiKey: openRouterKey.trim() })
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
        setAiError(userFacingError(err, 'Could not save AI key.'))
      } finally {
        setAiBusy(false)
        setConfirmKind(null)
      }
      return
    }

    setIgBusy(true)
    setIgError('')
    try {
      // Confirm then updateAdminInstagramSettings through BFF then gateway then Key Vault.
      const res = await updateAdminInstagramSettings(instagramToken.trim())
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
      setIgError(userFacingError(err, 'Could not save Instagram token.'))
    } finally {
      setIgBusy(false)
      setConfirmKind(null)
    }
  }

  // Extend asks Meta to renew the long-lived token without pasting a new secret.
  async function onExtendInstagram() {
    setExtendBusy(true)
    setIgError('')
    setIgSuccess(null)
    try {
      const res = await extendAdminInstagramToken()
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
        userFacingError(err, 'Could not renew Instagram token.'),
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

      {loading ? <AdminSettingsSkeleton variant="studio" /> : null}

      {loadError ? (
        <AdminDeskLoadError message={loadError} onRetry={() => void load()} />
      ) : null}

      {!loading && !loadError ? (
        // Panels are presentational. This parent owns BFF status loads and Key Vault saves.
        <div className="studio-settings__grid">
          <StudioAiKeyPanel
            canEditAiKey={canEditAiKey}
            aiSettings={aiSettings}
            openRouterKey={openRouterKey}
            onOpenRouterKeyChange={handleOpenRouterKeyChange}
            aiError={aiError}
            aiSuccess={aiSuccess}
            aiBusy={aiBusy}
            onSubmit={onOpenRouterSubmit}
          />

          <StudioInstagramPanel
            igSettings={igSettings}
            instagramToken={instagramToken}
            onInstagramTokenChange={handleInstagramTokenChange}
            igError={igError}
            igSuccess={igSuccess}
            igBusy={igBusy}
            extendBusy={extendBusy}
            onSubmit={onInstagramSubmit}
            onExtend={() => void onExtendInstagram()}
          />
        </div>
      ) : null}

      {/* Confirm before replace. Secrets go to Key Vault through the admin JWT BFF hop. */}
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
