'use client'

// Account settings UI. Loads profile via getAuthMe and saves via updateAuthMe and related auth APIs.
// Data hop: getAuthMe on mount through gateway :8082 to auth-service.
// Saves go to updateAuthMe, changeAuthPassword, or requestEmailChange.
// Soft-fail load shows AdminDeskLoadError. Unauthorized clears session for admin embeds.
import { FormEvent, useEffect, useState } from 'react'
import { useFormStarted } from '@/hooks/useFormStarted'

import {
  AdminDeskLoadError,
  AdminDeskLoading,
} from '@/components/admin/AdminDeskLoadState'
import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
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
import { getJwtToken, isAdminRole, type UserRole } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/authApiError'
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
import { Placeholders } from '@/lib/copy/placeholders'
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
  // Bumps to re-run getAuthMe after a soft-fail load.
  const [retryCount, setRetryCount] = useState(0)
  // Role decides admin vs customer field set after getAuthMe returns.
  const [role, setRole] = useState<UserRole | null>(null)
  // Email is read-only here. Changes go through requestEmailChange.
  const [email, setEmail] = useState('')

  // Profile form state mirrored from getAuthMe on mount.
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [addressLine1, setAddressLine1] = useState('')
  const [addressLine2, setAddressLine2] = useState('')

  const [profileBusy, setProfileBusy] = useState(false)
  const [profileErrors, setProfileErrors] = useState<{
    firstName?: string
    lastName?: string
    phone?: string
    addressLine1?: string
    addressLine2?: string
  }>({})
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)

  // Password card state. Cleared after changeAuthPassword succeeds.
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordErrors, setPasswordErrors] = useState<{
    currentPassword?: string
    newPassword?: string
  }>({})
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  // Flips true on submit so PasswordRequirements can show failures.
  const [passwordChecked, setPasswordChecked] = useState(false)

  // Email change card. Confirmation link is emailed to the new address.
  const [emailChangePassword, setEmailChangePassword] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailChangeBusy, setEmailChangeBusy] = useState(false)
  const [emailChangeErrors, setEmailChangeErrors] = useState<{
    emailChangePassword?: string
    newEmail?: string
  }>({})
  const [emailChangeSuccess, setEmailChangeSuccess] = useState<string | null>(null)

  const admin = isAdminRole(role)

  // Load current profile from getAuthMe on mount and when Try again bumps retryCount.
  // JWT 401 clears the session and sends the user to sign-in.
  useEffect(() => {
    const token = getJwtToken()
    if (!token) {
      setLoadError('Your session ended. Sign in again.')
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setLoadError(null)
    void (async () => {
      try {
        // api.ts then gateway then auth-service then DB for the signed-in profile.
        const res = await getAuthMe(token)
        if (cancelled) return
        applyProfile(res.data)
        setLoadError(null)
      } catch (error) {
        if (cancelled) return
        if (
          handleUnauthorizedError(error, {
            clearSession: true,
            onCleared: () => router.replace('/sign-in'),
          })
        ) {
          return
        }
        // Soft-fail load into the desk-style banner. Do not use form-field-error here.
        const message = error instanceof Error ? error.message : 'Your account did not load. Try again.'
        setLoadError(message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [router, retryCount])

  // Copy API profile into form state after load or save.
  function applyProfile(profile: AuthMeProfile) {
    setRole(profile.role)
    setEmail(profile.email ?? '')
    setFirstName(profile.firstName ?? '')
    setLastName(profile.lastName ?? '')
    setPhone(profile.phone ? formatPhoneNumber(profile.phone) : '')
    setAddressLine1(profile.addressLine1 ?? '')
    setAddressLine2(profile.addressLine2 ?? '')
  }

  const emailChangeDirty = Boolean(emailChangePassword.trim() || newEmail.trim())
  const passwordDirty = Boolean(currentPassword.trim() || newPassword.trim())
  // Profile save stays disabled until the user edits a profile field.
  const { started: profileStarted, markStarted: markProfileStarted } = useFormStarted()

  type ProfileErrorKey =
    | 'firstName'
    | 'lastName'
    | 'phone'
    | 'addressLine1'
    | 'addressLine2'

  function clearProfileError(key: ProfileErrorKey) {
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

  // Validate profile fields then PATCH via updateAuthMe.
  // Data hop: validate then updateAuthMe in api.ts then gateway then auth-service then DB.
  async function onSaveProfile(event: FormEvent) {
    event.preventDefault()
    if (profileBusy) return
    const token = getJwtToken()
    if (!token) {
      setProfileErrors({ firstName: 'Your session ended. Sign in again.' })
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

      let phoneValue = ''
      if (admin) {
        // Admin profile requires a complete phone. Customers may leave it blank.
        if (!phone.trim()) nextErrors.phone = 'Phone is required'
        else if (!isCompletePhoneNumber(phone)) {
          nextErrors.phone = 'Enter a 10-digit phone number.'
        } else {
          phoneValue = formatPhoneNumber(phone)
        }
      } else if (phone.trim()) {
        if (!isCompletePhoneNumber(phone)) {
          nextErrors.phone = 'Enter a 10-digit phone number.'
        } else {
          phoneValue = formatPhoneNumber(phone)
        }
      }

      if (!admin) {
        // Customer address lines are optional but length-capped.
        if (addressLine1.trim().length > FieldLimits.addressLine) {
          nextErrors.addressLine1 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
        }
        if (addressLine2.trim().length > FieldLimits.addressLine) {
          nextErrors.addressLine2 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
        }
      }

      if (Object.keys(nextErrors).length > 0) {
        setProfileErrors(nextErrors)
        return
      }

      const trimmedFirst = normalizePersonName(firstName)
      const trimmedLast = normalizePersonName(lastName)
      // Admin payload omits address. Customer payload includes both address lines.
      const payload = admin
        ? { firstName: trimmedFirst, lastName: trimmedLast, phone: phoneValue }
        : {
            firstName: trimmedFirst,
            lastName: trimmedLast,
            phone: phoneValue,
            addressLine1: addressLine1.trim(),
            addressLine2: addressLine2.trim(),
          }

      const res = await updateAuthMe(token, payload)
      applyProfile(res.data)
      setProfileSuccess(res.message?.trim() || 'Profile updated')
      // Refresh header account label when first name changes.
      window.dispatchEvent(new Event('auth-change'))
    } catch (error) {
      if (
        handleUnauthorizedError(error, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      setProfileErrors({
        firstName:
          error instanceof Error
            ? error.message
            : 'Your profile could not be updated. Try again.',
      })
    } finally {
      setProfileBusy(false)
    }
  }

  // Validate and POST new password via changeAuthPassword.
  // Data hop: validate then changeAuthPassword in api.ts then gateway then auth-service then DB.
  async function onSavePassword(event: FormEvent) {
    event.preventDefault()
    if (!passwordDirty || passwordBusy) return
    const token = getJwtToken()
    if (!token) {
      setPasswordErrors({ currentPassword: 'Your session ended. Sign in again.' })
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

      if (Object.keys(nextErrors).length > 0 || !passwordMeetsRequirements(newPassword)) {
        setPasswordErrors(nextErrors)
        return
      }

      await changeAuthPassword(token, currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setPasswordChecked(false)
      setPasswordSuccess('Password updated')
    } catch (error) {
      if (
        handleUnauthorizedError(error, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Your password could not be updated. Try again.'
      const onCurrent =
        /current password|incorrect password|wrong password|invalid password/i.test(message)
      setPasswordErrors(
        onCurrent ? { currentPassword: message } : { newPassword: message },
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  // Validate and POST email change request via requestEmailChange.
  // Data hop: validate then requestEmailChange in api.ts then gateway then auth-service then email confirmation.
  async function onRequestEmailChange(event: FormEvent) {
    event.preventDefault()
    if (!emailChangeDirty || emailChangeBusy) return
    const token = getJwtToken()
    if (!token) {
      setEmailChangeErrors({ emailChangePassword: 'Your session ended. Sign in again.' })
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
      if (
        handleUnauthorizedError(error, {
          clearSession: true,
          onCleared: () => router.replace('/sign-in'),
        })
      ) {
        return
      }
      const message =
        error instanceof Error
          ? error.message
          : 'Email change could not be started. Try again.'
      const onPassword = /password/i.test(message)
      setEmailChangeErrors(
        onPassword ? { emailChangePassword: message } : { newEmail: message },
      )
    } finally {
      setEmailChangeBusy(false)
    }
  }

  // Admin layout omits address fields. Customer layout includes them.
  const body = (
    <div className="account-settings-page">
      <header className="page-intro">
        <p className="subheading">{eyebrow}</p>
        <h1 className="page-intro__title font-display">Account settings</h1>
        <p className="page-intro__lede">{lede}</p>
      </header>

      {loading ? <AdminDeskLoading /> : null}

      {loadError ? (
        <AdminDeskLoadError
          message={loadError}
          onRetry={() => setRetryCount((count) => count + 1)}
        />
      ) : null}

      {!loading && !loadError ? (
        <div
          className={`account-settings-grid${admin ? ' account-settings-grid--admin' : ' account-settings-grid--customer'}`}
        >
          <div className="studio-form-shell account-settings-card account-settings-card--profile">
            {/* Profile card. Saves name, phone, and address via updateAuthMe. */}
            <form
              className="studio-form"
              onSubmit={onSaveProfile}
              onInput={markProfileStarted}
              noValidate
              aria-busy={profileBusy}
            >
              <div className="account-settings-card__body">
                <header className="studio-form__header">
                  <p className="subheading">Details</p>
                  <h2 className="studio-form__title font-display">
                    {admin ? 'Account settings' : 'Edit profile'}
                  </h2>
                  <p className="studio-form__description">
                    {admin
                      ? 'Update your name and phone.'
                      : 'Update your name, phone, and address.'}
                  </p>
                </header>

                <fieldset className="studio-form__fields" disabled={profileBusy}>
                  <div className="studio-form__grid studio-form__grid--2">
                    <Input
                      label="First name"
                      name="firstName"
                      value={firstName}
                      maxLength={FieldLimits.name}
                      required
                      autoComplete="given-name"
                      placeholder={Placeholders.firstName}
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
                      placeholder={Placeholders.lastName}
                      error={profileErrors.lastName}
                      onChange={(event) => {
                        setLastName(event.target.value)
                        clearProfileError('lastName')
                      }}
                    />
                  </div>

                  <div className="studio-form__grid studio-form__grid--2">
                    <Input
                      label="Email"
                      name="email"
                      id="account-email"
                      type="email"
                      value={email}
                      readOnly
                      disabled
                      autoComplete="email"
                    />
                    <Input
                      label="Phone"
                      name="phone"
                      type="tel"
                      value={phone}
                      maxLength={FieldLimits.phoneDisplay}
                      required={admin}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder={Placeholders.phone}
                      error={profileErrors.phone}
                      onChange={(event) => {
                        setPhone(formatPhoneNumber(event.target.value))
                        clearProfileError('phone')
                      }}
                    />
                  </div>

                  {!admin ? (
                    <div className="studio-form__grid studio-form__grid--2">
                      <Input
                        label="Address line 1"
                        name="addressLine1"
                        value={addressLine1}
                        maxLength={FieldLimits.addressLine}
                        autoComplete="address-line1"
                        placeholder={Placeholders.addressLine1}
                        error={profileErrors.addressLine1}
                        onChange={(event) => {
                          setAddressLine1(event.target.value)
                          clearProfileError('addressLine1')
                        }}
                      />
                      <Input
                        label="Address line 2"
                        name="addressLine2"
                        value={addressLine2}
                        maxLength={FieldLimits.addressLine}
                        autoComplete="address-line2"
                        placeholder={Placeholders.addressLine2}
                        error={profileErrors.addressLine2}
                        onChange={(event) => {
                          setAddressLine2(event.target.value)
                          clearProfileError('addressLine2')
                        }}
                      />
                    </div>
                  ) : null}
                </fieldset>

                <div className="studio-form__actions studio-form__actions--end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={profileBusy || !profileStarted}
                    className="studio-form__submit"
                  >
                    {profileBusy ? 'Saving…' : 'Save profile'}
                  </Button>
                </div>

                {profileSuccess ? (
                  <FormSuccessCard title={profileSuccess} />
                ) : null}
              </div>
            </form>
          </div>

          <div className="studio-form-shell account-settings-card account-settings-card--email">
            {/* Email card. Sends confirmation link via requestEmailChange. */}
            <form
              className="studio-form"
              onSubmit={onRequestEmailChange}
              noValidate
              aria-busy={emailChangeBusy}
            >
              <div className="account-settings-card__body">
                <header className="studio-form__header">
                  <p className="subheading">Email</p>
                  <h2 className="studio-form__title font-display">Change email</h2>
                  <p className="studio-form__description">
                    Confirm with your password. We&apos;ll email a link to the new address.
                  </p>
                </header>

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
                    placeholder={Placeholders.email}
                    error={emailChangeErrors.newEmail}
                    onChange={(event) => {
                      setNewEmail(event.target.value)
                      clearEmailChangeError('newEmail')
                    }}
                  />
                </fieldset>

                <div className="studio-form__actions studio-form__actions--end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={emailChangeBusy || !emailChangeDirty}
                    className="studio-form__submit"
                  >
                    {emailChangeBusy ? 'Sending…' : 'Send confirmation'}
                  </Button>
                </div>

                {emailChangeSuccess ? (
                  <FormSuccessCard title="Confirmation sent" detail={emailChangeSuccess} />
                ) : null}
              </div>
            </form>
          </div>

          <div className="studio-form-shell account-settings-card account-settings-card--password">
            {/* Password card. Updates credentials via changeAuthPassword. */}
            <form
              className="studio-form"
              onSubmit={onSavePassword}
              noValidate
              aria-busy={passwordBusy}
            >
              <div className="account-settings-card__body">
                <header className="studio-form__header">
                  <p className="subheading">Password</p>
                  <h2 className="studio-form__title font-display">Change password</h2>
                  <p className="studio-form__description">
                    Confirm with your current password, then choose a new one.
                  </p>
                </header>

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

                <div className="studio-form__actions studio-form__actions--end">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={passwordBusy || !passwordDirty}
                    className="studio-form__submit"
                  >
                    {passwordBusy ? 'Updating…' : 'Update password'}
                  </Button>
                </div>

                {passwordSuccess ? (
                  <FormSuccessCard title={passwordSuccess} />
                ) : null}
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  )

  // Customer pages wrap in home band. Admin embeds without outer frame.
  if (!withPageFrame) return body

  return (
    <section className={bandClass}>
      <div className="container-page">{body}</div>
    </section>
  )
}
