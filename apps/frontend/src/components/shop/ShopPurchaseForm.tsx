'use client'

import { userFacingError } from '@/lib/errors/userFacingMessage'

// Shop purchase checkout hop with Details then Review steps (commission-style stepper).
// Reached from /shop/[id]/purchase after the detail Purchase CTA.
// Data hop: contact and fulfillment then Review then checkoutArtwork through gateway to Stripe.
// Paid status becomes true after the Stripe webhook, not when this form redirects.
import SignedInContactSummary from '@/components/account/SignedInContactSummary'
import ContactFieldsBlock from '@/components/forms/ContactFieldsBlock'
import FulfillmentFields from '@/components/fulfillment/FulfillmentFields'
import ShopPurchaseReviewStep from '@/components/shop/ShopPurchaseReviewStep'
import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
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
import { fetchAuthSession, isAdminRole } from '@/lib/auth'
import { formatPhoneNumber, hasPhoneNumber, isCompletePhoneNumber } from '@/lib/format'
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
import { FormEvent, useEffect, useId, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useFormStarted } from '@/hooks/useFormStarted'

const PURCHASE_STEPS = [
  {
    id: 'details' as const,
    title: 'Details',
    description: 'Your contact info and Calgary pickup or drop-off.',
  },
  {
    id: 'review' as const,
    title: 'Review',
    description: 'Check your order, then confirm payment.',
  },
]

type ShopPurchaseFormProps = {
  artworkId: string
  artworkTitle: string
  artworkPrice: number
  artworkCategory?: string
  artworkDimensions?: string
  artworkMedium?: string
}

export default function ShopPurchaseForm({
  artworkId,
  artworkTitle,
  artworkPrice,
  artworkCategory,
  artworkDimensions,
  artworkMedium,
}: ShopPurchaseFormProps) {
  const router = useRouter()
  const stepTitleId = useId()
  const [currentStep, setCurrentStep] = useState(0)
  const [email, setEmail] = useState('')
  const [emailLocked, setEmailLocked] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [firstNameLocked, setFirstNameLocked] = useState(false)
  const [lastNameLocked, setLastNameLocked] = useState(false)
  const [phoneLocked, setPhoneLocked] = useState(false)
  const [fulfillment, setFulfillment] = useState<FulfillmentFormData>(emptyFulfillmentForm)
  const [emailError, setEmailError] = useState<string | undefined>()
  const [firstNameError, setFirstNameError] = useState<string | undefined>()
  const [lastNameError, setLastNameError] = useState<string | undefined>()
  const [phoneError, setPhoneError] = useState<string | undefined>()
  const [fulfillmentErrors, setFulfillmentErrors] = useState<FulfillmentFormErrors>({})
  const [busy, setBusy] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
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

  const activeStep = PURCHASE_STEPS[currentStep]
  const isReview = activeStep.id === 'review'
  const progressPercent = ((currentStep + 1) / PURCHASE_STEPS.length) * 100

  useEffect(() => {
    let cancelled = false
    void (async () => {
      const session = await fetchAuthSession()
      if (cancelled || !session.authenticated) return
      if (session.email) {
        setEmail(session.email)
        setEmailLocked(true)
      }
      try {
        const res = await getAuthMe()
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

  useEffect(() => {
    document.getElementById(stepTitleId)?.focus()
  }, [currentStep, stepTitleId])

  const hideAddressFields = Boolean(profilePresence?.addressLine1)
  const showEmailField = !emailLocked
  const showFirstNameField = !firstNameLocked
  const showLastNameField = !lastNameLocked
  const showPhoneField = !phoneLocked
  const showSyncHint = Boolean(
    profilePresence &&
      (hasMissingContactInputs(profilePresence) || !profilePresence.addressLine1),
  )

  // Review shows drop-off lines after profile merge so hidden inputs still appear.
  const fulfillmentForReview = withProfileAddressForDropoff(fulfillment, profileValues)

  function updateContactField(key: 'firstName' | 'lastName' | 'email' | 'phone', value: string) {
    markStarted()
    setSubmitError(null)
    switch (key) {
      case 'firstName':
        setFirstName(value)
        setFirstNameError(undefined)
        break
      case 'lastName':
        setLastName(value)
        setLastNameError(undefined)
        break
      case 'email':
        setEmail(value)
        setEmailError(undefined)
        break
      case 'phone':
        setPhone(formatPhoneNumber(value))
        setPhoneError(undefined)
        break
    }
  }

  function updateFulfillment(key: keyof FulfillmentFormData, value: string) {
    markStarted()
    setFulfillment((previous) => ({ ...previous, [key]: value }))
    setSubmitError(null)
    setFulfillmentErrors((previous) => {
      const next = { ...previous }
      delete next[key]
      if (key === 'fulfillmentMethod') {
        delete next.addressLine1
        delete next.addressLine2
        delete next.fulfillmentNotes
      }
      return next
    })
  }

  async function syncMissingProfile() {
    if (!profilePresence) return
    const session = await fetchAuthSession()
    if (!session.authenticated) return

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
      await updateAuthMe(payload)
    } catch {
      // Checkout continues even if profile sync fails.
    }
  }

  function validateDetails(): boolean {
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
      if (!isCompletePhoneNumber(phone)) {
        return 'Enter a complete phone number.'
      }
      return undefined
    })()

    const fulfillmentForSubmit = withProfileAddressForDropoff(fulfillment, profileValues)
    const nextFulfillmentErrors = validateFulfillmentForm(fulfillmentForSubmit)
    setEmailError(nextEmailError)
    setFirstNameError(nextFirstNameError)
    setLastNameError(nextLastNameError)
    setPhoneError(nextPhoneError)
    setFulfillmentErrors(nextFulfillmentErrors)

    return !(
      nextEmailError ||
      nextFirstNameError ||
      nextLastNameError ||
      nextPhoneError ||
      hasFulfillmentErrors(nextFulfillmentErrors)
    )
  }

  function onContinueToReview(event: FormEvent) {
    event.preventDefault()
    if (busy) return
    setSubmitError(null)
    setNotice(null)
    if (!validateDetails()) return
    setCurrentStep(1)
  }

  async function startCheckout() {
    if (busy) return
    setBusy(true)
    setSubmitError(null)
    try {
      const fulfillmentForSubmit = withProfileAddressForDropoff(fulfillment, profileValues)
      const fulfillmentPayload = normalizeFulfillmentForApi(fulfillmentForSubmit)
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
        throw new Error(
          userFacingError(result.message, 'Checkout could not start.'),
        )
      }

      await syncMissingProfile()

      const checkoutUrl = result.checkoutUrl?.trim()
      if (checkoutUrl) {
        window.location.assign(checkoutUrl)
        return
      }

      setNotice(
        userFacingError(
          result.message,
          'Online checkout is not configured yet. No charge was started.',
        ),
      )
    } catch (error) {
      setSubmitError(userFacingError(error, 'Checkout could not start.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="studio-form-shell">
      <nav className="commission-stepper" aria-label="Purchase progress">
        <ol className="commission-stepper__list">
          {PURCHASE_STEPS.map((step, index) => {
            const isActive = index === currentStep
            const isComplete = index < currentStep
            return (
              <li
                key={step.id}
                className={`commission-stepper__item${
                  isActive ? ' commission-stepper__item--active' : ''
                }${isComplete ? ' commission-stepper__item--complete' : ''}`}
              >
                <span className="commission-stepper__marker" aria-hidden>
                  {index + 1}
                </span>
                <span className="commission-stepper__label">{step.title}</span>
              </li>
            )
          })}
        </ol>
        <div className="commission-stepper__track" aria-hidden>
          <div
            className="commission-stepper__fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </nav>

      <form
        className="studio-form"
        onSubmit={isReview ? (e) => e.preventDefault() : onContinueToReview}
        noValidate
        aria-busy={busy}
      >
        <header className="studio-form__header">
          <p className="subheading">
            Step {currentStep + 1} of {PURCHASE_STEPS.length}
          </p>
          <h2
            id={stepTitleId}
            className="studio-form__title font-display"
            tabIndex={-1}
          >
            {activeStep.title}
          </h2>
          <p className="studio-form__description">
            {artworkPrice > 0
              ? activeStep.description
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

        {!isReview ? (
          <fieldset className="studio-form__fields" disabled={busy || artworkPrice <= 0}>
            {profilePresence ? (
              <SignedInContactSummary
                values={profileValues}
                showSyncHint={showSyncHint}
              />
            ) : null}

            <ContactFieldsBlock
              values={{ firstName, lastName, email, phone }}
              errors={{
                firstName: firstNameError,
                lastName: lastNameError,
                email: emailError,
                phone: phoneError,
              }}
              showFirstName={showFirstNameField}
              showLastName={showLastNameField}
              showEmail={showEmailField}
              showPhone={showPhoneField}
              idPrefix="purchase-"
              wrapSingleNameInGrid
              emailHint="Used for your receipt and order updates."
              phoneHint="Optional. Enter a complete number if provided."
              onFieldChange={updateContactField}
            />

            <FulfillmentFields
              values={fulfillment}
              errors={fulfillmentErrors}
              hideAddressFields={hideAddressFields}
              onChange={updateFulfillment}
            />
          </fieldset>
        ) : (
          <ShopPurchaseReviewStep
            piece={{
              title: artworkTitle,
              price: artworkPrice,
              category: artworkCategory,
              dimensions: artworkDimensions,
              medium: artworkMedium,
            }}
            contact={{ firstName, lastName, email, phone }}
            fulfillment={fulfillmentForReview}
          />
        )}

        <div className="studio-form__actions studio-form__actions--end">
          {isReview ? (
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => setCurrentStep(0)}
              >
                Back
              </Button>
              <Button
                type="button"
                variant="primary"
                disabled={busy || artworkPrice <= 0}
                className="studio-form__submit"
                onClick={() => void startCheckout()}
              >
                {busy ? 'Starting checkout…' : 'Confirm payment'}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => router.push(`/shop/${artworkId}`)}
              >
                Back to piece
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={busy || artworkPrice <= 0 || !started}
                className="studio-form__submit"
              >
                Continue
              </Button>
            </>
          )}
        </div>

        {notice && !submitError ? (
          <FormSuccessCard title="Checkout note" detail={notice} />
        ) : null}
      </form>
    </div>
  )
}
