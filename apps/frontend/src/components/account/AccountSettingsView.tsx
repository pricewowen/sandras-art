'use client'

import { FormEvent, useEffect, useState } from 'react'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { PasswordInput } from '@/components/ui/PasswordInput'
import { homeSectionAttrs } from '@/components/home/homeBand'
import {
  changeAuthPassword,
  getAuthMe,
  requestEmailChange,
  updateAuthMe,
  type AuthMeProfile,
} from '@/lib/api'
import { clearJwtToken, getJwtToken, isAdminRole, type UserRole } from '@/lib/auth'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import {
  passwordMeetsRequirements,
  validateNewPassword,
} from '@/lib/validation/password'
import PasswordRequirements from '@/components/auth/PasswordRequirements'
import {
  formatPhoneNumber,
  isCompletePhoneNumber,
} from '@/lib/formatPhoneNumber'
import { useRouter } from 'next/navigation'

type AccountSettingsViewProps = {
  eyebrow?: string
  lede: string
  /**
   * When false, parent already provides page frame (admin AdminShell).
   * Customer pages keep the default band + container.
   */
  withPageFrame?: boolean
}

export default function AccountSettingsView({
  eyebrow = 'Account',
  lede,
  withPageFrame = true,
}: AccountSettingsViewProps) {
  const router = useRouter()
  const { className: bandClass } = homeSectionAttrs('light')
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [role, setRole] = useState<UserRole | null>(null)
  const [email, setEmail] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')

  const [profileBusy, setProfileBusy] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordChecked, setPasswordChecked] = useState(false)

  const [emailChangePassword, setEmailChangePassword] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailChangeBusy, setEmailChangeBusy] = useState(false)
  const [emailChangeError, setEmailChangeError] = useState<string | null>(null)
  const [emailChangeSuccess, setEmailChangeSuccess] = useState<string | null>(null)

  const admin = isAdminRole(role)

  useEffect(() => {
    const token = getJwtToken()
    if (!token) {
      setLoadError('You need to sign in again.')
      setLoading(false)
      return
    }

    let cancelled = false
    void (async () => {
      try {
        const res = await getAuthMe(token)
        if (cancelled) return
        applyProfile(res.data)
        setLoadError(null)
      } catch (error) {
        if (cancelled) return
        const message = error instanceof Error ? error.message : 'Failed to load account'
        if (/unauthorized/i.test(message)) {
          clearJwtToken()
          router.replace('/sign-in')
          return
        }
        setLoadError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [router])

  function applyProfile(profile: AuthMeProfile) {
    setRole(profile.role)
    setEmail(profile.email ?? '')
    setFirstName(profile.firstName ?? '')
    setLastName(profile.lastName ?? '')
    setPhone(profile.phone ?? '')
  }

  async function onSaveProfile(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setProfileError('You need to sign in again.')
      return
    }

    setProfileBusy(true)
    setProfileError(null)
    setProfileSuccess(null)

    try {
      const nameFirstErr = validatePersonName(firstName, 'First name')
      if (nameFirstErr) throw new Error(nameFirstErr)
      const nameLastErr = validatePersonName(lastName, 'Last name')
      if (nameLastErr) throw new Error(nameLastErr)

      const trimmedFirst = normalizePersonName(firstName)
      const trimmedLast = normalizePersonName(lastName)

      let phoneValue: string | undefined
      if (admin) {
        if (!phone.trim()) throw new Error('Phone is required')
        if (!isCompletePhoneNumber(phone)) {
          throw new Error('Enter a 10-digit phone number.')
        }
        phoneValue = formatPhoneNumber(phone)
      }

      const payload = admin
        ? { firstName: trimmedFirst, lastName: trimmedLast, phone: phoneValue }
        : { firstName: trimmedFirst, lastName: trimmedLast }

      const res = await updateAuthMe(token, payload)
      applyProfile(res.data)
      setProfileSuccess(res.message?.trim() || 'Profile updated')
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Failed to update profile')
    } finally {
      setProfileBusy(false)
    }
  }

  async function onSavePassword(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setPasswordError('You need to sign in again.')
      return
    }

    setPasswordBusy(true)
    setPasswordError(null)
    setPasswordSuccess(null)
    setPasswordChecked(true)

    try {
      if (!currentPassword) throw new Error('Current password is required')
      const pwdErr = validateNewPassword(newPassword)
      if (pwdErr) throw new Error(pwdErr)

      await changeAuthPassword(token, currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setPasswordSuccess('Password updated')
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Failed to update password')
    } finally {
      setPasswordBusy(false)
    }
  }

  async function onRequestEmailChange(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setEmailChangeError('You need to sign in again.')
      return
    }

    setEmailChangeBusy(true)
    setEmailChangeError(null)
    setEmailChangeSuccess(null)

    try {
      if (!emailChangePassword) throw new Error('Current password is required')
      const trimmedNew = newEmail.trim().toLowerCase()
      if (!trimmedNew) throw new Error('New email is required')
      if (trimmedNew.length > FieldLimits.email) {
        throw new Error(`Email must be ${FieldLimits.email} characters or fewer.`)
      }
      if (!isValidEmail(trimmedNew)) throw new Error('Enter a valid email address.')
      if (trimmedNew === email.trim().toLowerCase()) {
        throw new Error('New email must be different from your current email.')
      }

      const message = await requestEmailChange(token, emailChangePassword, trimmedNew)
      setEmailChangePassword('')
      setNewEmail('')
      setEmailChangeSuccess(message)
    } catch (error) {
      setEmailChangeError(
        error instanceof Error ? error.message : 'Could not start email change',
      )
    } finally {
      setEmailChangeBusy(false)
    }
  }

  const body = (
    <div className="account-settings-page">
      <header className="page-intro">
        <p className="subheading">{eyebrow}</p>
        <h1 className="page-intro__title font-display">Account settings</h1>
        <p className="page-intro__lede">{lede}</p>
      </header>

      {loading ? (
        <p className="account-settings__hint" aria-live="polite">
          Loading account…
        </p>
      ) : null}

      {loadError ? (
        <div className="studio-form-error-banner" role="alert">
          <p>{loadError}</p>
        </div>
      ) : null}

      {!loading && !loadError ? (
        <div className="account-settings-stack">
          <div className="studio-form-shell">
            <form className="studio-form" onSubmit={onSaveProfile} noValidate aria-busy={profileBusy}>
              <header className="studio-form__header">
                <p className="subheading">Profile</p>
                <h2 className="studio-form__title font-display">
                  {admin ? 'Desk details' : 'Your details'}
                </h2>
                <p className="studio-form__description">
                  {admin
                    ? 'Name and phone only. Email is fixed.'
                    : 'Update your name. Change email in the section below.'}
                </p>
              </header>

              {profileError ? (
                <div className="studio-form-error-banner" role="alert">
                  <p>{profileError}</p>
                </div>
              ) : null}

              {profileSuccess ? (
                <p className="account-settings__success" role="status">
                  {profileSuccess}
                </p>
              ) : null}

              <fieldset className="studio-form__fields" disabled={profileBusy}>
                <div className="form-field">
                  <label className="form-field__label" htmlFor="account-email">
                    Email
                  </label>
                  <input
                    id="account-email"
                    className="form-field__input"
                    type="email"
                    value={email}
                    readOnly
                    disabled
                  />
                  <p className="form-field__hint">
                    {admin
                      ? 'Email cannot be changed here.'
                      : 'Shown for sign-in. Use Change email below to update it.'}
                  </p>
                </div>

                <div className="studio-form__grid studio-form__grid--2">
                  <Input
                    label="First name"
                    name="firstName"
                    value={firstName}
                    maxLength={FieldLimits.name}
                    required
                    autoComplete="given-name"
                    onChange={(event) => setFirstName(event.target.value)}
                  />
                  <Input
                    label="Last name"
                    name="lastName"
                    value={lastName}
                    maxLength={FieldLimits.name}
                    required
                    autoComplete="family-name"
                    onChange={(event) => setLastName(event.target.value)}
                  />
                </div>

                {admin ? (
                  <Input
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={phone}
                    maxLength={FieldLimits.phoneDisplay}
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    onChange={(event) => setPhone(formatPhoneNumber(event.target.value))}
                  />
                ) : null}
              </fieldset>

              <div className="studio-form__actions">
                <span className="studio-form__actions-spacer" aria-hidden />
                <Button
                  type="submit"
                  variant="primary"
                  disabled={profileBusy}
                  className="studio-form__submit"
                >
                  {profileBusy ? 'Saving…' : 'Save profile'}
                </Button>
              </div>
            </form>
          </div>

          {!admin ? (
            <div className="studio-form-shell">
              <form
                className="studio-form"
                onSubmit={onRequestEmailChange}
                noValidate
                aria-busy={emailChangeBusy}
              >
                <header className="studio-form__header">
                  <p className="subheading">Sign-in</p>
                  <h2 className="studio-form__title font-display">Change email</h2>
                  <p className="studio-form__description">
                    Re-enter your password, then confirm the new address from your inbox.
                  </p>
                </header>

                {emailChangeError ? (
                  <div className="studio-form-error-banner" role="alert">
                    <p>{emailChangeError}</p>
                  </div>
                ) : null}

                {emailChangeSuccess ? (
                  <p className="account-settings__success" role="status">
                    {emailChangeSuccess}
                  </p>
                ) : null}

                <fieldset className="studio-form__fields" disabled={emailChangeBusy}>
                  <PasswordInput
                    label="Current password"
                    name="emailChangePassword"
                    value={emailChangePassword}
                    autoComplete="current-password"
                    required
                    maxLength={FieldLimits.passwordMax}
                    onChange={(event) => setEmailChangePassword(event.target.value)}
                  />
                  <Input
                    label="New email"
                    name="newEmail"
                    type="email"
                    value={newEmail}
                    maxLength={FieldLimits.email}
                    required
                    autoComplete="email"
                    inputMode="email"
                    onChange={(event) => setNewEmail(event.target.value)}
                  />
                </fieldset>

                <div className="studio-form__actions">
                  <span className="studio-form__actions-spacer" aria-hidden />
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={emailChangeBusy}
                    className="studio-form__submit"
                  >
                    {emailChangeBusy ? 'Sending…' : 'Send confirmation'}
                  </Button>
                </div>
              </form>
            </div>
          ) : null}

          <div className="studio-form-shell">
            <form
              className="studio-form"
              onSubmit={onSavePassword}
              noValidate
              aria-busy={passwordBusy}
            >
              <header className="studio-form__header">
                <p className="subheading">Security</p>
                <h2 className="studio-form__title font-display">Password</h2>
                <p className="studio-form__description">
                  Current password required to set a new one.
                </p>
              </header>

              {passwordError ? (
                <div className="studio-form-error-banner" role="alert">
                  <p>{passwordError}</p>
                </div>
              ) : null}

              {passwordSuccess ? (
                <p className="account-settings__success" role="status">
                  {passwordSuccess}
                </p>
              ) : null}

              <fieldset className="studio-form__fields" disabled={passwordBusy}>
                <PasswordInput
                  label="Current password"
                  name="currentPassword"
                  value={currentPassword}
                  autoComplete="current-password"
                  required
                  maxLength={FieldLimits.passwordMax}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
                <PasswordInput
                  label="New password"
                  name="newPassword"
                  value={newPassword}
                  autoComplete="new-password"
                  required
                  maxLength={FieldLimits.passwordMax}
                  invalid={passwordChecked && !passwordMeetsRequirements(newPassword)}
                  onChange={(event) => {
                    setNewPassword(event.target.value)
                    setPasswordChecked(false)
                  }}
                >
                  <PasswordRequirements
                    password={newPassword}
                    showFailures={passwordChecked && !passwordMeetsRequirements(newPassword)}
                  />
                </PasswordInput>
              </fieldset>

              <div className="studio-form__actions">
                <span className="studio-form__actions-spacer" aria-hidden />
                <Button
                  type="submit"
                  variant="primary"
                  disabled={passwordBusy}
                  className="studio-form__submit"
                >
                  {passwordBusy ? 'Updating…' : 'Update password'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )

  if (!withPageFrame) return body

  return (
    <section className={bandClass}>
      <div className="container-page">{body}</div>
    </section>
  )
}
