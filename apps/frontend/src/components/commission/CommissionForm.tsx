'use client'

// Multi-step commission wizard for guests and signed-in customers.
// Data hop: form fields, then validateCommissionStep or validateCommissionForm, then mapCommissionFormToApi.
// Then submitCommission POSTs create through the BFF gateway to commission-service.
// Then uploadCommissionImages uses the create response uploadToken. Then optional updateAuthMe.
// Guests later track or pay via email links at /request/access/[token] (no JWT).
import CommissionBriefStep from '@/components/commission/CommissionBriefStep'
import CommissionContactStep from '@/components/commission/CommissionContactStep'
import CommissionProjectStep from '@/components/commission/CommissionProjectStep'
import CommissionReviewStep from '@/components/commission/CommissionReviewStep'
import { Button } from '@/components/ui/Button'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import {
  getAuthMe,
  submitCommission,
  updateAuthMe,
  uploadCommissionImages,
} from '@/lib/api'
import { userFacingError } from '@/lib/errors/userFacingMessage'
import {
  buildMissingProfileUpdate,
  buildProfileContactPresence,
  profileValuesFromAuthMe,
  type ProfileContactPresence,
  type ProfileContactValues,
} from '@/lib/account/profileContact'
import { fetchAuthSession, isAdminRole } from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/format'
import { maxTimelineDateInputValue, todayDateInputValue } from '@/lib/format'
import { mapCommissionFormToApi } from '@/lib/mappers/commission'
import { withProfileAddressForDropoff } from '@/lib/validation/fulfillment'
import {
  type CommissionFormData,
  type CommissionFormErrors,
  COMMISSION_BUDGET_DEFAULT_MAX,
  COMMISSION_BUDGET_DEFAULT_MIN,
  commissionSteps,
  emptyFulfillmentForm,
  getStepIndexForField,
  hasErrors,
  validateCommissionAttachments,
  validateCommissionForm,
  validateCommissionStep,
} from '@/lib/validation/commission'
import { useFormStarted } from '@/hooks/useFormStarted'
import { FormEvent, type KeyboardEvent, useEffect, useId, useState } from 'react'

// Default field values for a new guest request.
const initialForm: CommissionFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  ...emptyFulfillmentForm,
  pieceType: '',
  pieceTypeOther: '',
  environment: '',
  shape: '',
  width: '',
  height: '',
  diameter: '',
  dimUnit: 'in',
  mounting: '',
  timeline: '',
  timelineDate: '',
  budgetMin: String(COMMISSION_BUDGET_DEFAULT_MIN),
  budgetMax: String(COMMISSION_BUDGET_DEFAULT_MAX),
  inspiration: '',
  constraints: '',
  description: '',
  acceptedTerms: false,
}

// Back and Continue or Submit buttons for the wizard footer.
function CommissionFormActions({
  currentStep,
  isLastStep,
  loading,
  canContinue,
  onBack,
  onContinue,
  onSubmit,
}: {
  currentStep: number
  isLastStep: boolean
  loading?: boolean
  canContinue: boolean
  onBack: () => void
  onContinue: () => void
  onSubmit: () => void
}) {
  const showBack = currentStep > 0
  // Last step label switches to Submit request while the API call runs.
  const primaryLabel = isLastStep
    ? loading
      ? 'Submitting…'
      : 'Submit request'
    : 'Continue'

  return (
    <div className="studio-form__actions">
        {showBack ? (
          <Button
            type="button"
            variant="secondary"
            className="studio-form__back"
            onClick={onBack}
            disabled={loading}
          >
            Back
          </Button>
        ) : (
          <span className="studio-form__actions-spacer" aria-hidden />
        )}

        {/* Keep type="button" so a Continue-to-Submit re-render cannot submit mid-click. */}
        <Button
          type="button"
          className={isLastStep ? 'studio-form__submit' : 'studio-form__continue'}
          onClick={isLastStep ? onSubmit : onContinue}
          disabled={loading || !canContinue}
        >
          {primaryLabel}
        </Button>
    </div>
  )
}

export default function CommissionForm() {
  // Wizard state. Form fields, File attachments, and step index drive validate, map, then API submit.
  const [form, setForm] = useState<CommissionFormData>(initialForm)
  const [attachments, setAttachments] = useState<File[]>([])
  const [attachmentError, setAttachmentError] = useState<string | undefined>()
  const [errors, setErrors] = useState<CommissionFormErrors>({})
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [profilePresence, setProfilePresence] = useState<ProfileContactPresence | null>(
    null,
  )
  const [savedContact, setSavedContact] = useState<ProfileContactValues | null>(null)
  const attachmentsInputId = useId()
  const stepTitleId = 'commission-step-title'
  // Continue/Submit stays grayed until an edit on this step, or the step is already valid.
  const { started, markStarted } = useFormStarted(currentStep)

  // Prefill contact fields from the signed-in customer profile when present.
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const session = await fetchAuthSession()
      if (cancelled || !session.authenticated) return

      try {
        const res = await getAuthMe()
        // Staff should not submit commissions. Skip prefill for admin JWTs.
        if (cancelled || isAdminRole(res.data.role)) return
        const profile = res.data
        const values = profileValuesFromAuthMe(profile)
        setProfilePresence(buildProfileContactPresence(profile))
        setSavedContact(values)
        setForm((previous) => ({
          ...previous,
          // Keep any typing the user already started. Only fill empty fields.
          firstName: previous.firstName || values.firstName,
          lastName: previous.lastName || values.lastName,
          email: previous.email || values.email,
          phone: previous.phone || values.phone,
          addressLine1: previous.addressLine1 || values.addressLine1,
          addressLine2: previous.addressLine2 || values.addressLine2,
        }))
      } catch {
        // Guest / unauthenticated visitors keep the blank form.
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  const activeStep = commissionSteps[currentStep]
  const isLastStep = currentStep === commissionSteps.length - 1
  // Progress fill width for the stepper track under the step markers.
  const progressPercent = ((currentStep + 1) / commissionSteps.length) * 100
  // Date input min so timelineDate cannot pick a day in the past.
  const minTimelineDate = todayDateInputValue()
  // Caps Chromium date year spin; validation still requires a real YYYY-MM-DD.
  const maxTimelineDate = maxTimelineDateInputValue(5)
  // Enable Continue when the step is already valid (e.g. after Back) or after an edit.
  // Review has no fields, so it is always satisfied once reached.
  // Re-picking the same fulfillment option does not fire onChange, so started alone is not enough.
  const stepErrors = validateCommissionStep(
    currentStep,
    // Drop-off may reuse a saved profile address hidden in the UI.
    withProfileAddressForDropoff(form, savedContact),
  )
  const stepSatisfied = activeStep.id === 'review' || !hasErrors(stepErrors)
  const canContinue = activeStep.id === 'review' || started || stepSatisfied

  // Move screen reader focus to the step heading after navigation.
  function focusStepTitle() {
    window.requestAnimationFrame(() => {
      document.getElementById(stepTitleId)?.focus()
    })
  }

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
    // Field onChange marks the step started. Form onInput would re-render before select change and wipe the first pick.
    markStarted()
    // Phone gets the display mask. Changing shape/timeline clears dependent size/date fields.
    const nextValue = key === 'phone' ? formatPhoneNumber(value) : value
    setForm((previous) => {
      const next = { ...previous, [key]: nextValue }
      if (key === 'pieceType' && value !== 'other') {
        next.pieceTypeOther = ''
      }
      // Table/tabletop hides mounting; auto freestanding for the API preamble.
      if (key === 'pieceType' && value === 'table') {
        next.mounting = 'freestanding'
      }
      // Leaving table restores the mounting select; clear so the customer re-picks.
      if (key === 'pieceType' && value !== 'table' && previous.pieceType === 'table') {
        next.mounting = ''
      }
      if (key === 'shape' && value === 'rectangle') {
        next.diameter = ''
      }
      if (key === 'shape' && value === 'circle') {
        next.width = ''
        next.height = ''
      }
      if (key === 'timeline' && value !== 'specific-date') {
        next.timelineDate = ''
      }
      return next
    })
    setSubmitError(null)
    setErrors((previous) => {
      const next = { ...previous }
      delete next[key]
      if (key === 'pieceType') delete next.pieceTypeOther
      if (key === 'shape') {
        delete next.width
        delete next.height
        delete next.diameter
      }
      if (key === 'timeline') delete next.timelineDate
      if (key === 'fulfillmentMethod') {
        delete next.addressLine1
        delete next.addressLine2
        delete next.fulfillmentNotes
      }
      return next
    })
  }

  function updateAcceptedTerms(checked: boolean) {
    markStarted()
    setForm((previous) => ({ ...previous, acceptedTerms: checked }))
    setSubmitError(null)
    setErrors((previous) => {
      const next = { ...previous }
      delete next.acceptedTerms
      return next
    })
  }

  function updateBudgetRange(budgetMin: string, budgetMax: string) {
    markStarted()
    setForm((previous) => ({ ...previous, budgetMin, budgetMax }))
    setSubmitError(null)
    setErrors((previous) => {
      const next = { ...previous }
      delete next.budgetMin
      delete next.budgetMax
      return next
    })
  }

  // Reference photos stay in local state until after submitCommission succeeds.
  function handleAttachmentsChange(files: File[]) {
    markStarted()
    setAttachments(files)
    setAttachmentError(undefined)
    setSubmitError(null)
  }

  // Jump to the step that owns a field then focus its input.
  function focusField(key: keyof CommissionFormData) {
    const stepIndex = getStepIndexForField(key)
    if (stepIndex >= 0 && stepIndex !== currentStep) {
      setCurrentStep(stepIndex)
    }
    window.requestAnimationFrame(() => {
      document.getElementById(key)?.focus()
    })
  }

  function firstStepErrorField(
    stepErrors: CommissionFormErrors,
  ): keyof CommissionFormData | undefined {
    // Walk the active step field order so focus lands on the first invalid input.
    return activeStep.fields.find((field) => Boolean(stepErrors[field]))
  }

  // Validate only the active step before Continue or final submit.
  async function validateCurrentStep(): Promise<boolean> {
    // Same profile-address merge as the Continue gate so hidden drop-off lines validate.
    const resolvedForm = withProfileAddressForDropoff(form, savedContact)
    const stepErrors = validateCommissionStep(currentStep, resolvedForm)
    // Attachment checks run only on the brief step where the file picker lives.
    const briefAttachmentError =
      activeStep.id === 'brief' ? await validateCommissionAttachments(attachments) : undefined

    if (briefAttachmentError) {
      setAttachmentError(briefAttachmentError)
    }

    if (hasErrors(stepErrors) || briefAttachmentError) {
      setErrors((previous) => ({ ...previous, ...stepErrors }))
      if (hasErrors(stepErrors)) {
        const firstError = firstStepErrorField(stepErrors)
        if (firstError) focusField(firstError)
      } else {
        window.requestAnimationFrame(() => {
          document.getElementById(attachmentsInputId)?.focus()
        })
      }
      return false
    }

    setAttachmentError(undefined)
    setErrors((previous) => {
      const next = { ...previous }
      for (const field of activeStep.fields) {
        delete next[field]
      }
      return next
    })
    return true
  }

  // Clear step errors when the user moves backward.
  function handleBack() {
    setSubmitError(null)
    setErrors({})
    setAttachmentError(undefined)
    setCurrentStep((step) => Math.max(0, step - 1))
    focusStepTitle()
  }

  async function handleContinue() {
    if (!(await validateCurrentStep())) return
    setErrors({})
    setAttachmentError(undefined)
    // Advance one step. Cap at the last index so Continue cannot overrun.
    setCurrentStep((step) => Math.min(commissionSteps.length - 1, step + 1))
    focusStepTitle()
  }

  function handleFormKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter') return

    const tagName = (event.target as HTMLElement).tagName
    if (tagName === 'TEXTAREA' || tagName === 'BUTTON') return

    // No type="submit" control. Enter must advance or submit explicitly.
    event.preventDefault()
    if (isLastStep) {
      void handleFinalSubmit()
    } else {
      void handleContinue()
    }
  }

  // Form onSubmit backup. Primary path is the footer button click handlers.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isLastStep) {
      void handleContinue()
      return
    }
    void handleFinalSubmit()
  }

  // Full validate, then create via submitCommission, then photo upload, then optional profile sync.
  async function handleFinalSubmit() {
    if (!(await validateCurrentStep())) return

    // Drop-off may reuse the saved account address without showing inputs.
    const resolvedForm = {
      ...form,
      ...withProfileAddressForDropoff(form, savedContact),
    }

    // Final pass covers every step field, not only the brief step the user is on.
    const validationErrors = validateCommissionForm(resolvedForm)
    const attachmentsValidationError = await validateCommissionAttachments(attachments)
    if (attachmentsValidationError) {
      setAttachmentError(attachmentsValidationError)
    }

    // Jump back to the step that owns the first error before the create call.
    if (hasErrors(validationErrors) || attachmentsValidationError) {
      setErrors(validationErrors)
      const firstErrorField = Object.keys(validationErrors)[0] as keyof CommissionFormData
      if (firstErrorField) {
        const stepIndex = getStepIndexForField(firstErrorField)
        if (stepIndex >= 0) setCurrentStep(stepIndex)
        focusField(firstErrorField)
      } else if (attachmentsValidationError) {
        window.requestAnimationFrame(() => {
          document.getElementById(attachmentsInputId)?.focus()
        })
      }
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      // Mapper builds the JSON create body. submitCommission POSTs through the gateway to commission-service.
      const response = await submitCommission(mapCommissionFormToApi(resolvedForm, attachments))
      let photosFailed = false
      if (attachments.length > 0 && response.data?.id != null) {
        try {
          // One-time uploadToken from the create response. Not the JWT cookie.
          const uploadToken = response.data.uploadToken
          if (!uploadToken) {
            throw new Error('Missing upload token')
          }
          // Second hop. Multipart images go to commission-service references storage.
          await uploadCommissionImages(response.data.id, attachments, uploadToken)
        } catch {
          // Create already saved in commission-service. Soft-fail photos only. Do not re-POST the form.
          photosFailed = true
        }
      }

      // Best-effort profile fill-in for signed-in customers with missing fields.
      if (profilePresence) {
        const payload = buildMissingProfileUpdate(profilePresence, form)
        if (payload) {
          try {
            await updateAuthMe(payload)
          } catch {
            // Commission already saved. Profile sync is best-effort and does not undo create.
          }
        }
      }

      setSuccess(true)
      if (photosFailed) {
        // Soft messaging. The commission row exists even when references failed.
        setSubmitError(
          'Your request was received, but your photos did not upload. Email reference photos separately if needed.',
        )
      }
    } catch (err) {
      const message = userFacingError(
        err,
        'Your request did not send. Try again in a moment.',
      )
      if (/timed out/i.test(message)) {
        // Soft timeout copy. The create may already exist in commission-service.
        setSubmitError(
          'Request timed out. Check Requests or your email before trying again in case it already saved.',
        )
      } else {
        setSubmitError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  // Success screen replaces the wizard after submitCommission completes.
  if (success) {
    return (
      <FormSuccessCard title="Request received">
        <p>
          Thank you for your brief. I will review your details and reply within a few business days.
          If you are signed in, track it under Requests.
        </p>
        {submitError ? <p>{submitError}</p> : null}
      </FormSuccessCard>
    )
  }

  return (
    <div className="studio-form-shell">
      {/* Step markers and fill track. Labels come from commissionSteps. */}
      <nav className="commission-stepper" aria-label="Commission progress">
        <ol className="commission-stepper__list">
          {commissionSteps.map((step, index) => {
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
                  {isComplete ? '✓' : index + 1}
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
        onSubmit={handleSubmit}
        onKeyDown={handleFormKeyDown}
        noValidate
        className="studio-form"
        aria-busy={loading}
      >
        <header className="studio-form__header">
          <p className="subheading">
            Step {currentStep + 1} of {commissionSteps.length}
          </p>
          <h2
            id={stepTitleId}
            className="studio-form__title font-display"
            tabIndex={-1}
          >
            {activeStep.title}
          </h2>
          <p className="studio-form__description">{activeStep.description}</p>
        </header>

        {submitError ? (
          <p className="form-field-error" role="alert">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            <span>{submitError}</span>
          </p>
        ) : null}

        {activeStep.id !== 'review' ? (
          <fieldset className="studio-form__fields" disabled={loading}>
            {/* Renders contact, project, or brief fields based on the active step. */}
            {activeStep.id === 'contact' ? (
              <CommissionContactStep
                form={form}
                errors={errors}
                profilePresence={profilePresence}
                savedContact={savedContact}
                onFieldChange={updateField}
              />
            ) : null}

            {activeStep.id === 'project' ? (
              <CommissionProjectStep
                form={form}
                errors={errors}
                minTimelineDate={minTimelineDate}
                maxTimelineDate={maxTimelineDate}
                onFieldChange={updateField}
                onBudgetChange={updateBudgetRange}
              />
            ) : null}

            {activeStep.id === 'brief' ? (
              <CommissionBriefStep
                form={form}
                errors={errors}
                attachmentError={attachmentError}
                attachments={attachments}
                attachmentsInputId={attachmentsInputId}
                onFieldChange={updateField}
                onAcceptedTermsChange={updateAcceptedTerms}
                onAttachmentsChange={handleAttachmentsChange}
              />
            ) : null}
          </fieldset>
        ) : (
          <CommissionReviewStep
            form={withProfileAddressForDropoff(form, savedContact)}
            attachments={attachments}
          />
        )}
        <CommissionFormActions
          currentStep={currentStep}
          isLastStep={isLastStep}
          loading={loading}
          canContinue={canContinue}
          onBack={handleBack}
          onContinue={handleContinue}
          onSubmit={() => void handleFinalSubmit()}
        />
      </form>
    </div>
  )
}
