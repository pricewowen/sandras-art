'use client'

// Shop purchase form for a single artwork listing.
// Data hop: contact and fulfillment fields then local validate then ConfirmDialog.
// Then checkoutArtwork POSTs through the gateway :8082 to artwork-service, which starts Stripe.
// Success returns checkoutUrl. The browser then goes to Stripe hosted checkout.
// Paid status becomes true after the Stripe webhook, not when this form redirects.
import SignedInContactSummary from '@/components/account/SignedInContactSummary'
import FulfillmentFields from '@/components/fulfillment/FulfillmentFields'
import { Button } from '@/components/ui/Button'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import {
  checkoutArtwork,
  getAuthMe,
  updateAuthMe,
} from '@/lib/api'
import {
  buildMissingProfileUpdate,
  buildProfileContactPresence,
  hasMissingContactInputs,
  profileValuesFromAuthMe,
  type ProfileContactPresence,
} from '@/lib/account/profileContact'
import { getJwtEmail, getJwtToken, isAdminRole } from '@/lib/auth'
import { formatPhoneNumber, hasPhoneNumber, isCompletePhoneNumber } from '@/lib/formatPhoneNumber'
import { formatPrice } from '@/lib/formatPrice'
import { Placeholders } from '@/lib/copy/placeholders'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { normalizePersonName, validatePersonName } from '@/lib/validation/name'
import {
  emptyFulfillmentForm,
  hasFulfillmentErrors,
  normalizeFulfillmentForApi,
  validateFulfillmentForm,
  withProfileAddressForDropoff,
  type FulfillmentFormData,
  type FulfillmentFormErrors,
} from '@/lib/validation/fulfillment'
import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormStarted } from '@/hooks/useFormStarted'

type ShopPurchaseFormProps = {
  artworkId: string
  artworkTitle: string
  artworkPrice: number
}

export default function ShopPurchaseForm({
  artworkId,
  artworkTitle,
  artworkPrice,
}: ShopPurchaseFormProps) {
  const router = useRouter()
  // Contact fields. Locked when already stored on the signed-in profile.
  const [email, setEmail] = useState('')
  const [emailLocked, setEmailLocked] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [firstNameLocked, setFirstNameLocked] = useState(false)
  const [lastNameLocked, setLastNameLocked] = useState(false)
  const [phoneLocked, setPhoneLocked] = useState(false)
  // Pickup or drop-off fields sent with checkoutArtwork as fulfillment payload.
  const [fulfillment, setFulfillment] = useState<FulfillmentFormData>(emptyFulfillmentForm)
  const [emailError, setEmailError] = useState<string | undefined>()
  const [firstNameError, setFirstNameError] = useState<string | undefined>()
  const [lastNameError, setLastNameError] = useState<string | undefined>()
  const [phoneError, setPhoneError] = useState<string | undefined>()
  const [fulfillmentErrors, setFulfillmentErrors] = useState<FulfillmentFormErrors>({})
  // True while checkoutArtwork is in flight or redirecting to Stripe.
  const [busy, setBusy] = useState(false)
  const [confirmPay, setConfirmPay] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  // Presence flags from getAuthMe decide which contact inputs stay visible.
  const [profilePresence, setProfilePresence] = useState<ProfileContactPresence | null>(
    null,
  )
  const [profileValues, setProfileValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
  })
  const { started, markStarted } = useFormStarted()

  // Prefill from JWT email and getAuthMe when the customer is signed in.
  useEffect(() => {
    const token = getJwtToken()
    const jwtEmail = getJwtEmail(token)
    if (jwtEmail) {
      setEmail(jwtEmail)
      setEmailLocked(true)
    }
    if (!token) return

    let cancelled = false
    void (async () => {
      try {
        const res = await getAuthMe(token)
        // Staff accounts should not place orders, and profile prefill is customer-only.
        if (cancelled || isAdminRole(res.data.role)) return
        const profile = res.data
        const values = profileValuesFromAuthMe(profile)
        setProfilePresence(buildProfileContactPresence(profile))
        setProfileValues(values)
        if (values.email) {
          setEmail(values.email)
          setEmailLocked(true)
        }
        if (values.firstName) {
          setFirstName(values.firstName)
          setFirstNameLocked(true)
        }
        if (values.lastName) {
          setLastName(values.lastName)
          setLastNameLocked(true)
        }
        if (values.phone) {
          setPhone(values.phone)
          setPhoneLocked(true)
        }
        setFulfillment((previous) => ({
          ...previous,
          addressLine1: previous.addressLine1 || values.addressLine1,
          addressLine2: previous.addressLine2 || values.addressLine2,
        }))
      } catch {
        // Guests keep blank address fields.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  // Drop-off can reuse the saved account address without showing inputs.
  const hideAddressFields = Boolean(profilePresence?.addressLine1)
  const showEmailField = !emailLocked
  const showFirstNameField = !firstNameLocked
  const showLastNameField = !lastNameLocked
  const showPhoneField = !phoneLocked
  const showSyncHint = Boolean(
    profilePresence &&
      (hasMissingContactInputs(profilePresence) || !profilePresence.addressLine1),
  )

  function updateFulfillment(key: keyof FulfillmentFormData, value: string) {
    setFulfillment((previous) => ({ ...previous, [key]: value }))
    setSubmitError(null)
    setFulfillmentErrors((previous) => {
      const next = { ...previous }
      delete next[key]
      // Changing method clears address and notes errors that may no longer apply.
      if (key === 'fulfillmentMethod') {
        delete next.addressLine1
        delete next.addressLine2
        delete next.fulfillmentNotes
      }
      return next
    })
  }

  // Best-effort updateAuthMe for any profile fields filled in during checkout.
  async function syncMissingProfile() {
    if (!profilePresence) return
    const token = getJwtToken()
    if (!token) return

    const payload = buildMissingProfileUpdate(profilePresence, {
      firstName,
      lastName,
      email,
      phone,
      addressLine1: fulfillment.addressLine1,
      addressLine2: fulfillment.addressLine2,
    })
    if (!payload) return

    try {
      await updateAuthMe(token, payload)
    } catch {
      // Checkout continues even if profile sync fails.
    }
  }

  // Validate locally then open confirm before Stripe checkout.
  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (busy) return

    setSubmitError(null)
    setNotice(null)

    const nextEmailError = (() => {
      if (!email.trim()) return 'Email is required.'
      if (email.trim().length > FieldLimits.email) {
        return `Email must be ${FieldLimits.email} characters or fewer.`
      }
      if (!isValidEmail(email)) return 'Enter a valid email address.'
      return undefined
    })()

    const nextFirstNameError = validatePersonName(firstName, 'First name')
    const nextLastNameError = validatePersonName(lastName, 'Last name')
    const nextPhoneError = (() => {
      if (!hasPhoneNumber(phone)) return undefined
      // Optional phone, but partial digits are blocked before checkoutArtwork POST.
      if (!isCompletePhoneNumber(phone)) {
        return 'Enter a complete phone number.'
      }
      return undefined
    })()

    // Merge saved profile address for drop-off when the UI hid those fields.
    const fulfillmentForSubmit = withProfileAddressForDropoff(fulfillment, profileValues)
    const nextFulfillmentErrors = validateFulfillmentForm(fulfillmentForSubmit)
    setEmailError(nextEmailError)
    setFirstNameError(nextFirstNameError)
    setLastNameError(nextLastNameError)
    setPhoneError(nextPhoneError)
    setFulfillmentErrors(nextFulfillmentErrors)

    if (
      nextEmailError ||
      nextFirstNameError ||
      nextLastNameError ||
      nextPhoneError ||
      hasFulfillmentErrors(nextFulfillmentErrors)
    ) {
      return
    }

    setConfirmPay(true)
  }

  // Runs after ConfirmDialog. Buyer body then fulfillment then gateway then artwork-service then Stripe.
  async function startCheckout() {
    if (busy) return
    setBusy(true)
    setSubmitError(null)
    try {
      const fulfillmentForSubmit = withProfileAddressForDropoff(fulfillment, profileValues)
      // Normalize strips empty optional lines before they become the checkout JSON body.
      const fulfillmentPayload = normalizeFulfillmentForApi(fulfillmentForSubmit)
      // checkoutArtwork POSTs to gateway :8082, then artwork-service creates the Stripe session.
      const result = await checkoutArtwork(
        artworkId,
        {
          customerEmail: email.trim(),
          firstName: normalizePersonName(firstName),
          lastName: normalizePersonName(lastName),
          phone: hasPhoneNumber(phone) ? formatPhoneNumber(phone) : undefined,
        },
        fulfillmentPayload,
      )

      if (!result.success) {
        throw new Error(result.message?.trim() || 'Checkout could not start.')
      }

      // Profile sync is best-effort and must not block the Stripe redirect.
      await syncMissingProfile()

      // Full page assign hands payment off to Stripe. Success and cancel return to CheckoutResultShell pages.
      // Sold status and order create happen later in artwork-service webhook, not in this form.
      const checkoutUrl = result.checkoutUrl?.trim()
      if (checkoutUrl) {
        window.location.assign(checkoutUrl)
        return
      }

      // Soft notice when Stripe is not configured. No charge was started.
      setNotice(
        result.message?.trim() ||
          'Online checkout is not configured yet. No charge was started.',
      )
    } catch (error) {
      // Stay on the form when checkoutArtwork fails before redirect.
      setSubmitError(error instanceof Error ? error.message : 'Checkout could not start.')
    } finally {
      setBusy(false)
      setConfirmPay(false)
    }
  }

  return (
    <div className="studio-form-shell">
      <form
        className="studio-form"
        onSubmit={onSubmit}
        onInput={markStarted}
        noValidate
        aria-busy={busy}
      >
        <header className="studio-form__header">
          <p className="subheading">Purchase</p>
          <h2 className="studio-form__title font-display">{artworkTitle}</h2>
          <p className="studio-form__description">
            {artworkPrice > 0
              ? `${formatPrice(artworkPrice)}. Choose pickup or drop-off in Calgary, then continue to Stripe.`
              : 'Purchase is unavailable until a price is set.'}
          </p>
        </header>

        {submitError ? (
          <p className="form-field-error" role="alert">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            <span>{submitError}</span>
          </p>
        ) : null}

        <fieldset className="studio-form__fields" disabled={busy || artworkPrice <= 0}>
          {profilePresence ? (
            <SignedInContactSummary
              values={profileValues}
              showSyncHint={showSyncHint}
            />
          ) : null}

          {/* Name fields hidden when already stored on the signed-in profile. */}
          {(showFirstNameField || showLastNameField) && (
            <div className="studio-form__grid studio-form__grid--2">
              {showFirstNameField ? (
                <Input
                  id="purchase-firstName"
                  name="firstName"
                  label="First name"
                  required
                  value={firstName}
                  onChange={(event) => {
                    setFirstName(event.target.value)
                    setFirstNameError(undefined)
                    setSubmitError(null)
                  }}
                  error={firstNameError}
                  autoComplete="given-name"
                  placeholder={Placeholders.firstName}
                  maxLength={FieldLimits.name}
                />
              ) : null}
              {showLastNameField ? (
                <Input
                  id="purchase-lastName"
                  name="lastName"
                  label="Last name"
                  required
                  value={lastName}
                  onChange={(event) => {
                    setLastName(event.target.value)
                    setLastNameError(undefined)
                    setSubmitError(null)
                  }}
                  error={lastNameError}
                  autoComplete="family-name"
                  placeholder={Placeholders.lastName}
                  maxLength={FieldLimits.name}
                />
              ) : null}
            </div>
          )}

          {showEmailField ? (
            <Input
              id="purchase-email"
              name="email"
              type="email"
              label="Email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setEmailError(undefined)
                setSubmitError(null)
              }}
              error={emailError}
              autoComplete="email"
              inputMode="email"
              placeholder={Placeholders.email}
              maxLength={FieldLimits.email}
              hint="Used for your receipt and order updates."
            />
          ) : null}

          {showPhoneField ? (
            <Input
              id="purchase-phone"
              name="phone"
              type="tel"
              label="Phone"
              value={phone}
              onChange={(event) => {
                setPhone(formatPhoneNumber(event.target.value))
                setPhoneError(undefined)
                setSubmitError(null)
              }}
              error={phoneError}
              autoComplete="tel"
              placeholder={Placeholders.phone}
              hint="Optional. Enter a complete number if provided."
            />
          ) : null}

          {/* Pickup or drop-off. Sent with checkoutArtwork as fulfillment payload. */}
          <FulfillmentFields
            values={fulfillment}
            errors={fulfillmentErrors}
            hideAddressFields={hideAddressFields}
            onChange={updateFulfillment}
          />
        </fieldset>

        <div className="studio-form__actions studio-form__actions--end">
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            onClick={() => router.push(`/shop/${artworkId}`)}
          >
            Back to piece
          </Button>
          {/* Submit only opens ConfirmDialog. startCheckout runs after confirm. */}
          <Button
            type="submit"
            variant="primary"
            disabled={busy || artworkPrice <= 0 || !started}
            className="studio-form__submit"
          >
            {busy ? 'Starting checkout…' : 'Continue to payment'}
          </Button>
        </div>

        {notice && !submitError ? (
          <FormSuccessCard title="Checkout note" detail={notice} />
        ) : null}
      </form>

      <ConfirmDialog
        open={confirmPay}
        title="Continue to payment?"
        confirmLabel="Continue to payment"
        cancelLabel="Keep editing"
        busy={busy}
        onCancel={() => {
          if (!busy) setConfirmPay(false)
        }}
        onConfirm={() => {
          void startCheckout()
        }}
      >
        <p>
          Continue to Stripe to pay {formatPrice(artworkPrice)} for {artworkTitle}. Your
          order details are ready.
        </p>
      </ConfirmDialog>
    </div>
  )
}
