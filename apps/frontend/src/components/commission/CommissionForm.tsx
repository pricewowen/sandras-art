'use client'

// Multi-step commission wizard for guests and signed-in customers.
// Data hop: form fields then validateCommissionStep or validateCommissionForm then mapCommissionFormToApi.
// Then submitCommission hits the gateway, which routes to commission-service.
// Then uploadCommissionImages uses the create response uploadToken. Then optional updateAuthMe.
import BudgetRangeSlider from '@/components/commission/BudgetRangeSlider'
import CommissionAttachmentField from '@/components/commission/CommissionAttachmentField'
import SignedInContactSummary from '@/components/account/SignedInContactSummary'
import FulfillmentFields from '@/components/fulfillment/FulfillmentFields'
import { Button } from '@/components/ui/Button'
import FormStepReveal from '@/components/ui/FormStepReveal'
import FormSuccessCard from '@/components/ui/FormSuccessCard'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  getAuthMe,
  submitCommission,
  updateAuthMe,
  uploadCommissionImages,
} from '@/lib/api'
import {
  buildMissingProfileUpdate,
  buildProfileContactPresence,
  hasMissingContactInputs,
  profileValuesFromAuthMe,
  type ProfileContactPresence,
  type ProfileContactValues,
} from '@/lib/account/profileContact'
import { getJwtToken, isAdminRole } from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/formatPhoneNumber'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import { mapCommissionFormToApi } from '@/lib/mappers/commission'
import { Placeholders } from '@/lib/copy/placeholders'
import { withProfileAddressForDropoff } from '@/lib/validation/fulfillment'
import {
  type CommissionFormData,
  type CommissionFormErrors,
  COMMISSION_BUDGET_DEFAULT_MAX,
  COMMISSION_BUDGET_DEFAULT_MIN,
  commissionFieldMaxLength,
  commissionSteps,
  dimUnitOptions,
  emptyFulfillmentForm,
  environmentOptions,
  getStepIndexForField,
  hasErrors,
  mountingOptions,
  pieceTypeOptions,
  shapeOptions,
  timelineOptions,
  validateCommissionAttachments,
  validateCommissionForm,
  validateCommissionStep,
} from '@/lib/validation/commission'
import Link from 'next/link'
import { useFormStarted } from '@/hooks/useFormStarted'
import { FormEvent, type ChangeEvent, type KeyboardEvent, useEffect, useId, useState } from 'react'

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

type CommissionStepId = (typeof commissionSteps)[number]['id']

// Props for one wizard step. Parent owns form state and API callbacks.
type CommissionStepFieldsProps = {
  stepId: CommissionStepId
  form: CommissionFormData
  errors: CommissionFormErrors
  attachmentError?: string
  attachments: File[]
  attachmentsInputId: string
  minTimelineDate: string
  profilePresence: ProfileContactPresence | null
  savedContact: ProfileContactValues | null
  onFieldChange: (key: keyof CommissionFormData, value: string) => void
  onAcceptedTermsChange: (checked: boolean) => void
  onBudgetChange: (budgetMin: string, budgetMax: string) => void
  onAttachmentsChange: (files: File[]) => void
}

// Renders contact, project, or brief fields based on stepId.
function CommissionStepFields({
  stepId,
  form,
  errors,
  attachmentError,
  attachments,
  attachmentsInputId,
  minTimelineDate,
  profilePresence,
  savedContact,
  onFieldChange,
  onAcceptedTermsChange,
  onBudgetChange,
  onAttachmentsChange,
}: CommissionStepFieldsProps) {
  // Shared onChange helper for text inputs and selects.
  const change = (key: keyof CommissionFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onFieldChange(key, event.target.value)

  // Conditional sections open when the user picks "other" or shape-specific options.
  const pieceTypeOpen = form.pieceType === 'other'
  const rectangleOpen = form.shape === 'rectangle'
  const circleOpen = form.shape === 'circle'
  const timelineOpen = form.timeline === 'specific-date'

  // Signed-in customers skip fields already stored on their profile.
  const signedIn = profilePresence != null
  const showFirstName = !signedIn || !profilePresence.firstName
  const showLastName = !signedIn || !profilePresence.lastName
  const showEmail = !signedIn || !profilePresence.email
  const showPhone = !signedIn || !profilePresence.phone
  const hideAddressFields = Boolean(signedIn && profilePresence.addressLine1)
  const showNameRow = showFirstName || showLastName
  // Hint when submit will also save missing profile fields via updateAuthMe.
  const showSyncHint =
    signedIn &&
    (hasMissingContactInputs(profilePresence) || !profilePresence.addressLine1)

  return (
    <>
      {/* Step 1: contact info and Calgary fulfillment method. */}
      {stepId === 'contact' ? (
        <>
          {savedContact ? (
            <SignedInContactSummary
              values={savedContact}
              showSyncHint={showSyncHint}
            />
          ) : null}

          {showNameRow ? (
            showFirstName && showLastName ? (
              <div className="studio-form__grid studio-form__grid--2">
                <Input
                  id="firstName"
                  name="firstName"
                  label="First name"
                  required
                  value={form.firstName}
                  onChange={change('firstName')}
                  error={errors.firstName}
                  autoComplete="given-name"
                  placeholder={Placeholders.firstName}
                  maxLength={commissionFieldMaxLength.firstName}
                />
                <Input
                  id="lastName"
                  name="lastName"
                  label="Last name"
                  required
                  value={form.lastName}
                  onChange={change('lastName')}
                  error={errors.lastName}
                  autoComplete="family-name"
                  placeholder={Placeholders.lastName}
                  maxLength={commissionFieldMaxLength.lastName}
                />
              </div>
            ) : showFirstName ? (
              <Input
                id="firstName"
                name="firstName"
                label="First name"
                required
                value={form.firstName}
                onChange={change('firstName')}
                error={errors.firstName}
                autoComplete="given-name"
                placeholder={Placeholders.firstName}
                maxLength={commissionFieldMaxLength.firstName}
              />
            ) : (
              <Input
                id="lastName"
                name="lastName"
                label="Last name"
                required
                value={form.lastName}
                onChange={change('lastName')}
                error={errors.lastName}
                autoComplete="family-name"
                placeholder={Placeholders.lastName}
                maxLength={commissionFieldMaxLength.lastName}
              />
            )
          ) : null}

          {showEmail ? (
            <Input
              id="email"
              name="email"
              type="email"
              label="Email"
              required
              value={form.email}
              onChange={change('email')}
              error={errors.email}
              autoComplete="email"
              inputMode="email"
              placeholder={Placeholders.email}
              maxLength={commissionFieldMaxLength.email}
              hint="Used for quotes and project updates."
            />
          ) : null}

          {showPhone ? (
            <Input
              id="phone"
              name="phone"
              type="tel"
              label="Phone"
              value={form.phone}
              onChange={change('phone')}
              error={errors.phone}
              autoComplete="tel"
              placeholder={Placeholders.phone}
              maxLength={commissionFieldMaxLength.phone}
              hint="Optional. Use phone for updates if you prefer."
            />
          ) : null}

          <FulfillmentFields
            values={form}
            errors={errors}
            hideAddressFields={hideAddressFields}
            onChange={(key, value) => onFieldChange(key, value)}
          />
        </>
      ) : null}

      {/* Step 2: piece type, size, timeline, and budget range. */}
      {stepId === 'project' ? (
        <>
          <div className="studio-form__group">
            <Select
              id="pieceType"
              name="pieceType"
              label="Type of piece"
              required
              value={form.pieceType}
              onChange={change('pieceType')}
              error={errors.pieceType}
              placeholder={Placeholders.selectType}
              options={pieceTypeOptions}
              hint="Choose the closest match."
            />

            <FormStepReveal open={pieceTypeOpen}>
              <Input
                id="pieceTypeOther"
                name="pieceTypeOther"
                label="Describe the piece"
                required
                value={form.pieceTypeOther}
                onChange={change('pieceTypeOther')}
                error={errors.pieceTypeOther}
                placeholder={Placeholders.pieceTypeOther}
                maxLength={commissionFieldMaxLength.pieceTypeOther}
              />
            </FormStepReveal>
          </div>

          <div className="studio-form__grid studio-form__grid--2">
            <Select
              id="environment"
              name="environment"
              label="Environment"
              required
              value={form.environment}
              onChange={change('environment')}
              error={errors.environment}
              placeholder={Placeholders.selectEnvironment}
              options={environmentOptions}
              hint="Indoor or outdoor use affects the materials."
            />
            <Select
              id="mounting"
              name="mounting"
              label="Mounting"
              required
              value={form.mounting}
              onChange={change('mounting')}
              error={errors.mounting}
              placeholder={Placeholders.selectMounting}
              options={mountingOptions}
              hint="How the piece will sit or hang."
            />
          </div>

          <div className="studio-form__group">
            <Select
              id="shape"
              name="shape"
              label="Shape"
              required
              value={form.shape}
              onChange={change('shape')}
              error={errors.shape}
              placeholder={Placeholders.selectShape}
              options={shapeOptions}
              hint="An approximate size is fine."
            />

            <FormStepReveal open={rectangleOpen}>
              <div className="studio-form__grid studio-form__grid--dims">
                <Input
                  id="width"
                  name="width"
                  type="number"
                  inputMode="decimal"
                  label="Width"
                  required
                  value={form.width}
                  onChange={change('width')}
                  error={errors.width}
                  placeholder={Placeholders.width}
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.width}
                />
                <Input
                  id="height"
                  name="height"
                  type="number"
                  inputMode="decimal"
                  label="Height"
                  required
                  value={form.height}
                  onChange={change('height')}
                  error={errors.height}
                  placeholder={Placeholders.height}
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.height}
                />
                <Select
                  id="dimUnit"
                  name="dimUnit"
                  label="Unit"
                  required
                  value={form.dimUnit}
                  onChange={change('dimUnit')}
                  options={dimUnitOptions}
                />
              </div>
            </FormStepReveal>

            <FormStepReveal open={circleOpen}>
              <div className="studio-form__grid studio-form__grid--dims-circle">
                <Input
                  id="diameter"
                  name="diameter"
                  type="number"
                  inputMode="decimal"
                  label="Diameter"
                  required
                  value={form.diameter}
                  onChange={change('diameter')}
                  error={errors.diameter}
                  placeholder={Placeholders.diameter}
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.diameter}
                />
                <Select
                  id="dimUnit-circle"
                  name="dimUnit"
                  label="Unit"
                  required
                  value={form.dimUnit}
                  onChange={change('dimUnit')}
                  options={dimUnitOptions}
                />
              </div>
            </FormStepReveal>
          </div>

          <div className="studio-form__group">
            <Select
              id="timeline"
              name="timeline"
              label="Timeline"
              required
              value={form.timeline}
              onChange={change('timeline')}
              error={errors.timeline}
              placeholder={Placeholders.selectTimeline}
              options={timelineOptions}
              hint="When you need the finished piece."
            />

            <FormStepReveal open={timelineOpen}>
              <Input
                id="timelineDate"
                name="timelineDate"
                type="date"
                label="Needed by"
                required
                value={form.timelineDate}
                min={minTimelineDate}
                onChange={change('timelineDate')}
                error={errors.timelineDate}
                hint="The latest date that works for you."
              />
            </FormStepReveal>
          </div>

          <BudgetRangeSlider
            budgetMin={form.budgetMin}
            budgetMax={form.budgetMax}
            error={errors.budgetMin ?? errors.budgetMax}
            onChange={onBudgetChange}
          />
        </>
      ) : null}

      {/* Step 3: inspiration, reference photos, and project vision. */}
      {stepId === 'brief' ? (
        <>
          <Textarea
            id="inspiration"
            name="inspiration"
            label="Inspiration"
            value={form.inspiration}
            onChange={change('inspiration')}
            error={errors.inspiration}
            placeholder={Placeholders.inspiration}
            maxLength={commissionFieldMaxLength.inspiration}
            hint="Optional. Share moods, styles, or pieces you like."
          />

          <CommissionAttachmentField
            inputId={attachmentsInputId}
            files={attachments}
            onFilesChange={onAttachmentsChange}
            error={attachmentError}
          />

          <Textarea
            id="constraints"
            name="constraints"
            label="Materials and colours"
            value={form.constraints}
            onChange={change('constraints')}
            error={errors.constraints}
            placeholder={Placeholders.constraints}
            maxLength={commissionFieldMaxLength.constraints}
            hint="Optional. Woods, epoxy colours, or finishes you prefer."
          />
          <Textarea
            id="description"
            name="description"
            label="Project vision"
            required
            value={form.description}
            onChange={change('description')}
            error={errors.description}
            placeholder={Placeholders.commissionDescription}
            showCount
            maxLength={commissionFieldMaxLength.description}
            hint="Share the space, purpose, and feeling you want."
          />

          <div className="sign-up-terms">
            <label className="sign-in-remember field-control" htmlFor="acceptedTerms">
              <input
                id="acceptedTerms"
                type="checkbox"
                name="acceptedTerms"
                checked={form.acceptedTerms}
                onChange={(event) => onAcceptedTermsChange(event.target.checked)}
                className="sign-in-remember__checkbox"
                aria-invalid={errors.acceptedTerms ? true : undefined}
                aria-describedby={
                  errors.acceptedTerms ? 'commission-acceptedTerms-error' : undefined
                }
              />
              <span>
                I agree to the{' '}
                <Link href="/terms" className="sign-in-link" target="_blank" rel="noopener noreferrer">
                  Terms of Use
                </Link>{' '}
                and{' '}
                <Link href="/privacy" className="sign-in-link" target="_blank" rel="noopener noreferrer">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            {errors.acceptedTerms ? (
              <p id="commission-acceptedTerms-error" className="form-field-error" role="alert">
                <span className="form-field-error__icon" aria-hidden>
                  !
                </span>
                {errors.acceptedTerms}
              </p>
            ) : null}
          </div>
        </>
      ) : null}
    </>
  )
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
  // Continue/Submit stays grayed out until the user edits a field on the active step.
  const { started, markStarted } = useFormStarted(currentStep)

  // Prefill contact fields from the signed-in customer profile when present.
  useEffect(() => {
    // JWT from local storage. No token means guest form stays blank.
    const token = getJwtToken()
    if (!token) return

    let cancelled = false
    void (async () => {
      try {
        // getAuthMe goes through the gateway to auth-service.
        const res = await getAuthMe(token)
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

  // Move screen reader focus to the step heading after navigation.
  function focusStepTitle() {
    window.requestAnimationFrame(() => {
      document.getElementById(stepTitleId)?.focus()
    })
  }

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
    markStarted()
    // Phone gets the display mask. Changing shape/timeline clears dependent size/date fields.
    const nextValue = key === 'phone' ? formatPhoneNumber(value) : value
    setForm((previous) => {
      const next = { ...previous, [key]: nextValue }
      if (key === 'pieceType' && value !== 'other') {
        next.pieceTypeOther = ''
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
    const stepErrors = validateCommissionStep(currentStep, form)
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

  // Full validate, then gateway POST via submitCommission, then photo upload, then optional profile sync.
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
      // mapCommissionFormToApi becomes the JSON body. submitCommission POSTs through the gateway to commission-service.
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
          // Request already saved in commission-service. Do not re-submit the form body on retry.
          photosFailed = true
        }
      }

      // Best-effort profile fill-in for signed-in customers with missing fields.
      if (profilePresence) {
        const token = getJwtToken()
        const payload = buildMissingProfileUpdate(profilePresence, form)
        if (token && payload) {
          try {
            // updateAuthMe goes through the gateway to auth-service. Soft-fail if it errors.
            await updateAuthMe(token, payload)
          } catch {
            // Commission already saved. Profile sync is best-effort.
          }
        }
      }

      setSuccess(true)
      if (photosFailed) {
        setSubmitError(
          'Your request was received, but your photos did not upload. Email reference photos separately if needed.',
        )
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (/timed out/i.test(message)) {
        // Timeout soft copy. The create may already exist in commission-service.
        setSubmitError(
          'Request timed out. Check Requests or your email before trying again in case it already saved.',
        )
      } else {
        setSubmitError(message.trim() || 'Your request did not send. Try again in a moment.')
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

  const stepFieldsShared = {
    stepId: activeStep.id,
    minTimelineDate,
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
        onInput={markStarted}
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

        <fieldset className="studio-form__fields" disabled={loading}>
          <CommissionStepFields
            {...stepFieldsShared}
            form={form}
            errors={errors}
            attachmentError={attachmentError}
            attachments={attachments}
            attachmentsInputId={attachmentsInputId}
            profilePresence={profilePresence}
            savedContact={savedContact}
            onFieldChange={updateField}
            onAcceptedTermsChange={updateAcceptedTerms}
            onBudgetChange={updateBudgetRange}
            onAttachmentsChange={handleAttachmentsChange}
          />
        </fieldset>
        <CommissionFormActions
          currentStep={currentStep}
          isLastStep={isLastStep}
          loading={loading}
          canContinue={started}
          onBack={handleBack}
          onContinue={handleContinue}
          onSubmit={() => void handleFinalSubmit()}
        />
      </form>
    </div>
  )
}
