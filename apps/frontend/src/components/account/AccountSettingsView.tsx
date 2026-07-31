'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Account settings UI for profile, email change, password, and optional self-disable.
// Load path: getAuthMe then HttpOnly cookie via BFF then gateway then auth-service. Not browser Bearer.
// Saves go to updateAuthMe, changeAuthPassword, or requestEmailChange on the same BFF session path.
// Soft-fail load shows AdminDeskLoadError. Unauthorized clears session and sends the user home.
// Disable account (CUSTOMER / ADMIN only) reuses studio-danger-zone chrome like delete listing.
import { FormEvent, useEffect, useState } from 'react'
import { useFormStarted } from '@/hooks/useFormStarted'

import {
  AdminDeskLoadError,
  AdminDeskLoading,
} from '@/components/admin/AdminDeskLoadState'
import AccountEmailCard from '@/components/account/AccountEmailCard'
import AccountPasswordCard from '@/components/account/AccountPasswordCard'
import AccountProfileCard from '@/components/account/AccountProfileCard'
import AccountDisableZone from '@/components/account/AccountDisableZone'
import { homeSectionAttrs } from '@/components/home/homeBand'
import {
  changeAuthPassword,
  getAuthMe,
  requestEmailChange,
  updateAuthMe,
  type AuthMeProfile,
} from '@/lib/api'
import { isAdminRole, isSuperAdminRole, type UserRole } from '@/lib/auth'
import { handleUnauthorizedError } from '@/lib/auth'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import {
  passwordMeetsRequirements,
  trimPassword,
  validateNewPassword,
} from '@/lib/validation/password'
import {
  formatPhoneNumber,
  isCompletePhoneNumber,
} from '@/lib/format'
import { useRouter } from 'next/navigation'

type AccountSettingsViewProps = {
  eyebrow?: string
  lede: string
  /**
   * When false, parent already provides page frame (admin AdminShell).
   * Customer pages keep the default band and container.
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
  // Email is read-only on the profile card. Changes go through requestEmailChange.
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
  // Studio owner (SUPER_ADMIN) cannot self-disable. Customers and desk ADMIN can.
  const canDisableAccount = role === 'CUSTOMER' || (admin && !isSuperAdminRole(role))

  // Load current profile on mount and when Try again bumps retryCount.
  // getAuthMe uses HttpOnly cookie via BFF. Browser never attaches Bearer.
  // Session 401 clears the cookie path and sends the user to sign-in.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setLoadError(null)
    void (async () => {
      try {
        const res = await getAuthMe()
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
        const message = userFacingError(error, 'Your account did not load. Try again.')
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
    // Display format for the phone input. Raw digits go back on save when complete.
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

  // Dispatches AccountProfileCard edits to the matching field state and clears its error.
  function updateProfileField(key: ProfileErrorKey, value: string) {
    switch (key) {
      case 'firstName':
        setFirstName(value)
        break
      case 'lastName':
        setLastName(value)
        break
      case 'phone':
        // Live format while typing so the 10-digit check matches the display value.
        setPhone(formatPhoneNumber(value))
        break
      case 'addressLine1':
        setAddressLine1(value)
        break
      case 'addressLine2':
        setAddressLine2(value)
        break
    }
    clearProfileError(key)
  }

  // Dispatches AccountEmailCard edits to the matching field state and clears its error.
  function updateEmailChangeField(key: 'emailChangePassword' | 'newEmail', value: string) {
    if (key === 'emailChangePassword') {
      setEmailChangePassword(value)
    } else {
      setNewEmail(value)
    }
    clearEmailChangeError(key)
  }

  // Dispatches AccountPasswordCard edits to the matching field state and clears its error.
  function updatePasswordField(key: 'currentPassword' | 'newPassword', value: string) {
    if (key === 'currentPassword') {
      setCurrentPassword(value)
    } else {
      setNewPassword(value)
      // Reset checked so rule failures hide until the next submit attempt.
      setPasswordChecked(false)
    }
    clearPasswordError(key)
  }

  // Validate profile fields then PATCH via updateAuthMe.
  // Data hop: validate then updateAuthMe then HttpOnly cookie via BFF then gateway then auth-service then DB.
  async function onSaveProfile(event: FormEvent) {
    event.preventDefault()
    if (profileBusy) return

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

      const res = await updateAuthMe(payload)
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
      // Surface API failures on firstName so the profile card shows one banner slot.
      setProfileErrors({
        firstName: userFacingError(
          error,
          'Your profile could not be updated. Try again.',
        ),
      })
    } finally {
      setProfileBusy(false)
    }
  }

  // Validate and POST new password via changeAuthPassword.
  // Data hop: validate then changeAuthPassword then HttpOnly cookie via BFF then gateway then auth-service then DB.
  async function onSavePassword(event: FormEvent) {
    event.preventDefault()
    if (!passwordDirty || passwordBusy) return

    setPasswordBusy(true)
    setPasswordErrors({})
    setPasswordSuccess(null)
    setPasswordChecked(true)

    try {
      // Leading and trailing spaces never ship. Trim only on submit, not while typing.
      const nextCurrent = trimPassword(currentPassword)
      const nextNew = trimPassword(newPassword)
      if (nextCurrent !== currentPassword) setCurrentPassword(nextCurrent)
      if (nextNew !== newPassword) setNewPassword(nextNew)

      const nextErrors: typeof passwordErrors = {}
      if (!nextCurrent) nextErrors.currentPassword = 'Current password is required'
      const pwdErr = validateNewPassword(nextNew)
      if (pwdErr) nextErrors.newPassword = pwdErr

      // Block the API call when client rules fail, even if nextErrors is empty.
      if (Object.keys(nextErrors).length > 0 || !passwordMeetsRequirements(nextNew)) {
        setPasswordErrors(nextErrors)
        return
      }

      await changeAuthPassword(nextCurrent, nextNew)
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
      const raw = error instanceof Error ? error.message : ''
      const message = userFacingError(
        error,
        'Your password could not be updated. Try again.',
      )
      // Heuristic: password-worded API errors attach to the current-password field.
      const onCurrent =
        /current password|incorrect password|wrong password|invalid password/i.test(
          raw || message,
        )
      setPasswordErrors(
        onCurrent ? { currentPassword: message } : { newPassword: message },
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  // Validate and POST email change request via requestEmailChange.
  // Data hop: validate then requestEmailChange then HttpOnly cookie via BFF then gateway then auth-service then email.
  async function onRequestEmailChange(event: FormEvent) {
    event.preventDefault()
    if (!emailChangeDirty || emailChangeBusy) return

    setEmailChangeBusy(true)
    setEmailChangeErrors({})
    setEmailChangeSuccess(null)

    try {
      // Leading and trailing spaces never ship. Trim only on submit, not while typing.
      const nextPassword = trimPassword(emailChangePassword)
      if (nextPassword !== emailChangePassword) {
        setEmailChangePassword(nextPassword)
      }

      const nextErrors: typeof emailChangeErrors = {}
      if (!nextPassword) {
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

      const message = await requestEmailChange(nextPassword, trimmedNew)
      setEmailChangePassword('')
      setNewEmail('')
      // Profile email stays until the user confirms via the emailed link.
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
      const raw = error instanceof Error ? error.message : ''
      const message = userFacingError(
        error,
        'Email change could not be started. Try again.',
      )
      // Heuristic: password-worded API errors attach to the current-password field.
      const onPassword = /password/i.test(raw || message)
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

      {/* Forms stay hidden until getAuthMe succeeds so fields are not empty-then-filled. */}
      {!loading && !loadError ? (
        <>
          <div
            className={`account-settings-grid${admin ? ' account-settings-grid--admin' : ' account-settings-grid--customer'}`}
          >
            <AccountProfileCard
              admin={admin}
              email={email}
              firstName={firstName}
              lastName={lastName}
              phone={phone}
              addressLine1={addressLine1}
              addressLine2={addressLine2}
              errors={profileErrors}
              busy={profileBusy}
              started={profileStarted}
              successMessage={profileSuccess}
              onMarkStarted={markProfileStarted}
              onFieldChange={updateProfileField}
              onSubmit={onSaveProfile}
            />

            <AccountEmailCard
              emailChangePassword={emailChangePassword}
              newEmail={newEmail}
              errors={emailChangeErrors}
              busy={emailChangeBusy}
              dirty={emailChangeDirty}
              successMessage={emailChangeSuccess}
              onFieldChange={updateEmailChangeField}
              onSubmit={onRequestEmailChange}
            />

            <AccountPasswordCard
              currentPassword={currentPassword}
              newPassword={newPassword}
              errors={passwordErrors}
              busy={passwordBusy}
              dirty={passwordDirty}
              checked={passwordChecked}
              successMessage={passwordSuccess}
              onFieldChange={updatePasswordField}
              onSubmit={onSavePassword}
            />
          </div>

          {canDisableAccount ? (
            // Soft disable uses the same JWT as profile saves but a separate DELETE call.
            <AccountDisableZone
              disabled={profileBusy || passwordBusy || emailChangeBusy}
            />
          ) : null}
        </>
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

