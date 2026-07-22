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
  isValidNewPassword,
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
  const [profileErrors, setProfileErrors] = useState<{
    firstName?: string
    lastName?: string
    phone?: string
  }>({})
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string
    newPassword?: string
  }>({})
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [passwordChecked, setPasswordChecked] = useState(false)

  const [emailChangePassword, setEmailChangePassword] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailChangeBusy, setEmailChangeBusy] = useState(false)
  const [emailChangeErrors, setEmailChangeErrors] = useState<{
    emailChangePassword?: string
    newEmail?: string
  }>({})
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

  function clearProfileError(key: 'firstName' | 'lastName' | 'phone') {
    setProfileErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function clearPasswordError(key: 'currentPassword' | 'newPassword') {
    setPasswordErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function clearEmailChangeError(key: 'emailChangePassword' | 'newEmail') {
    setEmailChangeErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  async function onSaveProfile(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setProfileErrors({ firstName: 'You need to sign in again.' })
      return
    }

    setProfileBusy(true)
    setProfileErrors({})
    setProfileSuccess(null)

    try {
      const nextErrors: typeof profileErrors = {}
      const nameFirstErr = validatePersonName(firstName, 'First name')
      if (nameFirstErr) nextErrors.firstName = nameFirstErr
      const nameLastErr = validatePersonName(lastName, 'Last name')
      if (nameLastErr) nextErrors.lastName = nameLastErr

      let phoneValue: string | undefined
      if (admin) {
        if (!phone.trim()) nextErrors.phone = 'Phone is required'
        else if (!isCompletePhoneNumber(phone)) {
          nextErrors.phone = 'Enter a 10-digit phone number.'
        } else {
          phoneValue = formatPhoneNumber(phone)
        }
      }

      if (Object.keys(nextErrors).length > 0) {
        setProfileErrors(nextErrors)
        return
      }

      const trimmedFirst = normalizePersonName(firstName)
      const trimmedLast = normalizePersonName(lastName)
      const payload = admin
        ? { firstName: trimmedFirst, lastName: trimmedLast, phone: phoneValue }
        : { firstName: trimmedFirst, lastName: trimmedLast }

      const res = await updateAuthMe(token, payload)
      applyProfile(res.data)
      setProfileSuccess(res.message?.trim() || 'Profile updated')
    } catch (error) {
      setProfileErrors({
        firstName: error instanceof Error ? error.message : 'Failed to update profile',
      })
    } finally {
      setProfileBusy(false)
    }
  }

  async function onSavePassword(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setPasswordErrors({ currentPassword: 'You need to sign in again.' })
      return
    }

    setPasswordBusy(true)
    setPasswordErrors({})
    setPasswordSuccess(null)
    setPasswordChecked(true)

    try {
      const nextErrors: typeof passwordErrors = {}
      if (!currentPassword) nextErrors.currentPassword = 'Current password is required'
      const pwdErr = validateNewPassword(newPassword)
      if (pwdErr) nextErrors.newPassword = pwdErr

      if (Object.keys(nextErrors).length > 0 || !isValidNewPassword(newPassword)) {
        setPasswordErrors(nextErrors)
        return
      }

      await changeAuthPassword(token, currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setPasswordChecked(false)
      setPasswordSuccess('Password updated')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update password'
      const onCurrent =
        /current password|incorrect password|wrong password|invalid password/i.test(message)
      setPasswordErrors(
        onCurrent ? { currentPassword: message } : { newPassword: message },
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  async function onRequestEmailChange(event: FormEvent) {
    event.preventDefault()
    const token = getJwtToken()
    if (!token) {
      setEmailChangeErrors({ emailChangePassword: 'You need to sign in again.' })
      return
    }

    setEmailChangeBusy(true)
    setEmailChangeErrors({})
    setEmailChangeSuccess(null)

    try {
      const nextErrors: typeof emailChangeErrors = {}
      if (!emailChangePassword) {
        nextErrors.emailChangePassword = 'Current password is required'
      }
      const trimmedNew = newEmail.trim().toLowerCase()
      if (!trimmedNew) nextErrors.newEmail = 'New email is required'
      else if (trimmedNew.length > FieldLimits.email) {
        nextErrors.newEmail = `Email must be ${FieldLimits.email} characters or fewer.`
      } else if (!isValidEmail(trimmedNew)) {
        nextErrors.newEmail = 'Enter a valid email address.'
      } else if (trimmedNew === email.trim().toLowerCase()) {
        nextErrors.newEmail = 'New email must be different from your current email.'
      }

      if (Object.keys(nextErrors).length > 0) {
        setEmailChangeErrors(nextErrors)
        return
      }

      const message = await requestEmailChange(token, emailChangePassword, trimmedNew)
      setEmailChangePassword('')
      setNewEmail('')
      setEmailChangeSuccess(message)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not start email change'
      const onPassword = /password/i.test(message)
      setEmailChangeErrors(
        onPassword ? { emailChangePassword: message } : { newEmail: message },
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
        <p className="form-field-error" role="alert">
          <span className="form-field-error__icon" aria-hidden>
            !
          </span>
          <span>{loadError}</span>
        </p>
      ) : null}

      {!loading && !loadError ? (
        <div
          className={`account-settings-grid${admin ? ' account-settings-grid--admin' : ' account-settings-grid--customer'}`}
        >
          <div className="studio-form-shell account-settings-card account-settings-card--profile">
            <form className="studio-form" onSubmit={onSaveProfile} noValidate aria-busy={profileBusy}>
              <div className="account-settings-card__body">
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
                      error={profileErrors.firstName}
                      onChange={(event) => {
                        setFirstName(event.target.value)
                        clearProfileError('firstName')
                      }}
                    />
                    <Input
                      label="Last name"
                      name="lastName"
                      value={lastName}
                      maxLength={FieldLimits.name}
                      required
                      autoComplete="family-name"
                      error={profileErrors.lastName}
                      onChange={(event) => {
                        setLastName(event.target.value)
                        clearProfileError('lastName')
                      }}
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
                      error={profileErrors.phone}
                      onChange={(event) => {
                        setPhone(formatPhoneNumber(event.target.value))
                        clearProfileError('phone')
                      }}
                    />
                  ) : null}
                </fieldset>
              </div>

              <div className="studio-form-card__footer">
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
            <div className="studio-form-shell account-settings-card account-settings-card--email">
              <form
                className="studio-form"
                onSubmit={onRequestEmailChange}
                noValidate
                aria-busy={emailChangeBusy}
              >
                <div className="account-settings-card__body">
                  <header className="studio-form__header">
                    <p className="subheading">Sign-in</p>
                    <h2 className="studio-form__title font-display">Change email</h2>
                    <p className="studio-form__description">
                      Re-enter your password, then confirm the new address from your inbox.
                    </p>
                  </header>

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
                      error={emailChangeErrors.emailChangePassword}
                      onChange={(event) => {
                        setEmailChangePassword(event.target.value)
                        clearEmailChangeError('emailChangePassword')
                      }}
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
                      error={emailChangeErrors.newEmail}
                      onChange={(event) => {
                        setNewEmail(event.target.value)
                        clearEmailChangeError('newEmail')
                      }}
                    />
                  </fieldset>
                </div>

                <div className="studio-form-card__footer">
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

          <div className="studio-form-shell account-settings-card account-settings-card--password">
            <form
              className="studio-form"
              onSubmit={onSavePassword}
              noValidate
              aria-busy={passwordBusy}
            >
              <div className="account-settings-card__body">
                <header className="studio-form__header">
                  <p className="subheading">Security</p>
                  <h2 className="studio-form__title font-display">Password</h2>
                  <p className="studio-form__description">
                    Current password required to set a new one.
                  </p>
                </header>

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
                    error={passwordErrors.currentPassword}
                    onChange={(event) => {
                      setCurrentPassword(event.target.value)
                      clearPasswordError('currentPassword')
                    }}
                  />
                  <PasswordInput
                    label="New password"
                    name="newPassword"
                    value={newPassword}
                    autoComplete="new-password"
                    required
                    maxLength={FieldLimits.passwordMax}
                    error={passwordErrors.newPassword}
                    invalid={
                      !passwordErrors.newPassword
                      && passwordChecked
                      && !passwordMeetsRequirements(newPassword)
                    }
                    onChange={(event) => {
                      setNewPassword(event.target.value)
                      setPasswordChecked(false)
                      clearPasswordError('newPassword')
                    }}
                  >
                    <PasswordRequirements
                      password={newPassword}
                      showFailures={passwordChecked && !passwordMeetsRequirements(newPassword)}
                    />
                  </PasswordInput>
                </fieldset>
              </div>

              <div className="studio-form-card__footer">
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
