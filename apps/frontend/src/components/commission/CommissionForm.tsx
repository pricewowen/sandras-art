'use client'

import CommissionAttachmentField from '@/components/commission/CommissionAttachmentField'
import { Button } from '@/components/ui/Button'
import FormStepReveal from '@/components/ui/FormStepReveal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { getAuthMe, submitCommission, uploadCommissionImages } from '@/lib/api'
import { getJwtToken, isAdminRole } from '@/lib/auth'
import { formatPhoneNumber } from '@/lib/formatPhoneNumber'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import { mapCommissionFormToApi } from '@/lib/mappers/commission'
import {
  type CommissionFormData,
  type CommissionFormErrors,
  budgetOptions,
  canadianProvinceOptions,
  commissionFieldMaxLength,
  commissionSteps,
  dimUnitOptions,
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
import { FormEvent, type ChangeEvent, type KeyboardEvent, useEffect, useId, useState } from 'react'

const initialForm: CommissionFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  province: '',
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
  budgetRange: '',
  inspiration: '',
  constraints: '',
  description: '',
}

type CommissionStepId = (typeof commissionSteps)[number]['id']

type CommissionStepFieldsProps = {
  stepId: CommissionStepId
  form: CommissionFormData
  errors: CommissionFormErrors
  attachmentError?: string
  attachments: File[]
  attachmentsInputId: string
  minTimelineDate: string
  onFieldChange: (key: keyof CommissionFormData, value: string) => void
  onAttachmentsChange: (files: File[]) => void
}

function CommissionStepFields({
  stepId,
  form,
  errors,
  attachmentError,
  attachments,
  attachmentsInputId,
  minTimelineDate,
  onFieldChange,
  onAttachmentsChange,
}: CommissionStepFieldsProps) {
  const change = (key: keyof CommissionFormData) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      onFieldChange(key, event.target.value)

  const pieceTypeOpen = form.pieceType === 'other'
  const rectangleOpen = form.shape === 'rectangle'
  const circleOpen = form.shape === 'circle'
  const timelineOpen = form.timeline === 'specific-date'

  return (
    <>
      {stepId === 'contact' ? (
        <>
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
              maxLength={commissionFieldMaxLength.lastName}
            />
          </div>

          <div className="studio-form__grid studio-form__grid--2">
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
              placeholder="you@example.com"
              maxLength={commissionFieldMaxLength.email}
              hint="Used for quotes and project updates."
            />
            <Input
              id="phone"
              name="phone"
              type="tel"
              label="Phone"
              value={form.phone}
              onChange={change('phone')}
              error={errors.phone}
              autoComplete="tel"
              placeholder="Optional"
              maxLength={commissionFieldMaxLength.phone}
              hint="Optional. Use phone for updates if you prefer."
            />
          </div>

          <div className="studio-form__grid studio-form__grid--2">
            <Input
              id="city"
              name="city"
              label="City"
              required
              value={form.city}
              onChange={change('city')}
              error={errors.city}
              autoComplete="address-level2"
              placeholder="Calgary"
              maxLength={commissionFieldMaxLength.city}
            />
            <Select
              id="province"
              name="province"
              label="Province or territory"
              required
              value={form.province}
              onChange={change('province')}
              error={errors.province}
              placeholder="Select a province or territory"
              options={canadianProvinceOptions}
            />
          </div>
        </>
      ) : null}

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
              placeholder="Select a type"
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
                placeholder="For example, bench, shelf, or custom furniture"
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
              placeholder="Select an environment"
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
              placeholder="Select a preference"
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
              placeholder="Select a shape"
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
                  placeholder="24"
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
                  placeholder="36"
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
                  placeholder="48"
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
              placeholder="Select a timeline"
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

          <Select
            id="budgetRange"
            name="budgetRange"
            label="Budget range"
            value={form.budgetRange}
            onChange={change('budgetRange')}
            options={budgetOptions}
            hint="Optional. Your budget helps guide options in range."
          />
        </>
      ) : null}

      {stepId === 'brief' ? (
        <>
          <Textarea
            id="inspiration"
            name="inspiration"
            label="Inspiration"
            value={form.inspiration}
            onChange={change('inspiration')}
            error={errors.inspiration}
            placeholder="For example, warm wood tones and a calm feel for the living room"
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
            label="Must-haves and avoid"
            value={form.constraints}
            onChange={change('constraints')}
            error={errors.constraints}
            placeholder="Wood tones to keep or avoid, epoxy preferences, and natural cracks"
            maxLength={commissionFieldMaxLength.constraints}
            hint="Optional. Materials, colours, or details to include or avoid."
          />
          <Textarea
            id="description"
            name="description"
            label="Project vision"
            required
            value={form.description}
            onChange={change('description')}
            error={errors.description}
            placeholder="Describe the space, purpose, and feeling you want."
            showCount
            maxLength={commissionFieldMaxLength.description}
            hint="Share the space, purpose, and feeling you want."
          />
        </>
      ) : null}
    </>
  )
}

function CommissionFormActions({
  currentStep,
  isLastStep,
  loading,
  onBack,
  onContinue,
  onSubmit,
}: {
  currentStep: number
  isLastStep: boolean
  loading?: boolean
  onBack: () => void
  onContinue: () => void
  onSubmit: () => void
}) {
  const showBack = currentStep > 0
  const primaryLabel = isLastStep
    ? loading
      ? 'Submitting…'
      : 'Submit request'
    : 'Continue'

  return (
    <div className="studio-form-card__footer">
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

        {/* Keep type="button" so Continue→Submit re-render cannot submit mid-click. */}
        <Button
          type="button"
          className={isLastStep ? 'studio-form__submit' : 'studio-form__continue'}
          onClick={isLastStep ? onSubmit : onContinue}
          disabled={loading}
        >
          {primaryLabel}
        </Button>
      </div>
    </div>
  )
}

export default function CommissionForm() {
  // Wizard state: form fields + File attachments + step index drive validate → map → API.
  const [form, setForm] = useState<CommissionFormData>(initialForm)
  const [attachments, setAttachments] = useState<File[]>([])
  const [attachmentError, setAttachmentError] = useState<string | undefined>()
  const [errors, setErrors] = useState<CommissionFormErrors>({})
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const attachmentsInputId = useId()
  const stepTitleId = 'commission-step-title'

  // Prefill contact fields from the signed-in customer profile when present.
  useEffect(() => {
    const token = getJwtToken()
    if (!token) return

    let cancelled = false
    void (async () => {
      try {
        const res = await getAuthMe(token)
        if (cancelled || isAdminRole(res.data.role)) return
        const profile = res.data
        setForm((previous) => ({
          ...previous,
          firstName: previous.firstName || profile.firstName?.trim() || '',
          lastName: previous.lastName || profile.lastName?.trim() || '',
          email: previous.email || profile.email?.trim() || '',
          phone:
            previous.phone ||
            (profile.phone ? formatPhoneNumber(profile.phone) : ''),
          city: previous.city || profile.city?.trim() || '',
          province: previous.province || profile.province?.trim().toUpperCase() || '',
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
  const progressPercent = ((currentStep + 1) / commissionSteps.length) * 100
  const minTimelineDate = todayDateInputValue()

  function focusStepTitle() {
    window.requestAnimationFrame(() => {
      document.getElementById(stepTitleId)?.focus()
    })
  }

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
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
      return next
    })
  }

  function handleAttachmentsChange(files: File[]) {
    setAttachments(files)
    setAttachmentError(undefined)
    setSubmitError(null)
  }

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
    return activeStep.fields.find((field) => Boolean(stepErrors[field]))
  }

  async function validateCurrentStep(): Promise<boolean> {
    const stepErrors = validateCommissionStep(currentStep, form)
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isLastStep) {
      void handleContinue()
      return
    }
    void handleFinalSubmit()
  }

  async function handleFinalSubmit() {
    if (!(await validateCurrentStep())) return

    const validationErrors = validateCommissionForm(form)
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
      const response = await submitCommission(mapCommissionFormToApi(form, attachments))
      let photosFailed = false
      if (attachments.length > 0 && response.data?.id != null) {
        try {
          const uploadToken = response.data.uploadToken
          if (!uploadToken) {
            throw new Error('Missing upload token')
          }
          await uploadCommissionImages(response.data.id, attachments, uploadToken)
        } catch {
          // Request already saved — do not re-submit the form body on retry.
          photosFailed = true
        }
      }
      setSuccess(true)
      if (photosFailed) {
        setSubmitError(
          'Your request was received, but your photos did not upload. Email reference photos separately if needed.',
        )
      }
    } catch {
      setSubmitError('Your request did not send. Try again in a moment.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="commission-success" role="status" aria-live="polite">
        <div className="commission-success__icon" aria-hidden>
          ✓
        </div>
        <h2 className="commission-success__title font-display">Request received</h2>
        <p className="commission-success__copy">
          Thank you for your brief. I will review your details and reply within a few business days.
          If you are signed in, track it under Requests.
        </p>
        {submitError ? <p className="commission-success__copy">{submitError}</p> : null}
      </div>
    )
  }

  const stepFieldsShared = {
    stepId: activeStep.id,
    minTimelineDate,
  }

  return (
    <div className="studio-form-shell">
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

        <fieldset className="studio-form__fields" disabled={loading}>
          <CommissionStepFields
            {...stepFieldsShared}
            form={form}
            errors={errors}
            attachmentError={attachmentError}
            attachments={attachments}
            attachmentsInputId={attachmentsInputId}
            onFieldChange={updateField}
            onAttachmentsChange={handleAttachmentsChange}
          />
        </fieldset>
        <CommissionFormActions
          currentStep={currentStep}
          isLastStep={isLastStep}
          loading={loading}
          onBack={handleBack}
          onContinue={handleContinue}
          onSubmit={() => void handleFinalSubmit()}
        />
      </form>
    </div>
  )
}
