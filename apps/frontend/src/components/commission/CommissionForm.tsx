'use client'

import { Button } from '@/components/ui/Button'
import FormStableBody from '@/components/ui/FormStableBody'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { submitCommission } from '@/lib/api'
import { mapCommissionFormToApi } from '@/lib/mappers/commission'
import {
  type CommissionFormData,
  type CommissionFormErrors,
  budgetOptions,
  canadianProvinceOptions,
  commissionAttachmentAccept,
  commissionFieldMaxLength,
  commissionSteps,
  dimUnitOptions,
  environmentOptions,
  formatPhoneNumber,
  getStepIndexForField,
  hasErrors,
  mountingOptions,
  pieceTypeOptions,
  shapeOptions,
  timelineOptions,
  todayDateInputValue,
  validateCommissionAttachments,
  validateCommissionForm,
  validateCommissionStep,
} from '@/lib/validation/commission'
import { FormEvent, type ChangeEvent, type KeyboardEvent, type ReactNode, useId, useState } from 'react'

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

const BRIEF_SIZE_ATTACHMENT_ERROR = 'Attachments must be PNG or JPEG images.'

function FormReveal({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      className="commission-form__reveal"
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <div className="commission-form__reveal-inner">
        <div className="commission-form__reveal-panel">
          <div className="commission-form__reveal-body">{children}</div>
        </div>
      </div>
    </div>
  )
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
  sizing?: boolean
  onFieldChange?: (key: keyof CommissionFormData, value: string) => void
  onAttachmentsChange?: (event: ChangeEvent<HTMLInputElement>) => void
  onRemoveAttachment?: (index: number) => void
}

function CommissionStepFields({
  stepId,
  form,
  errors,
  attachmentError,
  attachments,
  attachmentsInputId,
  minTimelineDate,
  sizing = false,
  onFieldChange,
  onAttachmentsChange,
  onRemoveAttachment,
}: CommissionStepFieldsProps) {
  const id = (base: string) => (sizing ? `commission-sizer-${base}` : base)
  const fieldProps = sizing
    ? { readOnly: true as const, tabIndex: -1 as const }
    : {}
  const noopChange = () => undefined
  const change = (key: keyof CommissionFormData) =>
    sizing || !onFieldChange
      ? noopChange
      : (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
          onFieldChange(key, event.target.value)

  // Reveals follow live form choices; closed subgroups do not reserve height.
  const pieceTypeOpen = form.pieceType === 'other'
  const rectangleOpen = form.shape === 'rectangle'
  const circleOpen = form.shape === 'circle'
  const timelineOpen = form.timeline === 'specific-date'

  // Sizer reserves error-row height without showing/announcing messages.
  const errProps = (key: keyof CommissionFormData) =>
    sizing
      ? { reserveErrorSpace: Boolean(errors[key]) }
      : { error: errors[key] }

  return (
    <>
      {stepId === 'contact' ? (
        <>
          <div className="commission-form__grid commission-form__grid--2">
            <Input
              id={id('firstName')}
              name={sizing ? undefined : 'firstName'}
              label="First name"
              required
              value={form.firstName}
              onChange={change('firstName')}
              {...errProps('firstName')}
              autoComplete={sizing ? 'off' : 'given-name'}
              maxLength={commissionFieldMaxLength.firstName}
              {...fieldProps}
            />
            <Input
              id={id('lastName')}
              name={sizing ? undefined : 'lastName'}
              label="Last name"
              required
              value={form.lastName}
              onChange={change('lastName')}
              {...errProps('lastName')}
              autoComplete={sizing ? 'off' : 'family-name'}
              maxLength={commissionFieldMaxLength.lastName}
              {...fieldProps}
            />
          </div>

          <div className="commission-form__grid commission-form__grid--2">
            <Input
              id={id('email')}
              name={sizing ? undefined : 'email'}
              type="email"
              label="Email"
              required
              value={form.email}
              onChange={change('email')}
              {...errProps('email')}
              autoComplete={sizing ? 'off' : 'email'}
              inputMode="email"
              placeholder="you@example.com"
              maxLength={commissionFieldMaxLength.email}
              hint="Primary contact for quotes and project updates."
              {...fieldProps}
            />
            <Input
              id={id('phone')}
              name={sizing ? undefined : 'phone'}
              type="tel"
              label="Phone"
              value={form.phone}
              onChange={change('phone')}
              {...errProps('phone')}
              autoComplete={sizing ? 'off' : 'tel'}
              placeholder="(403) 555-1234"
              maxLength={commissionFieldMaxLength.phone}
              hint="Optional. If included, this will be used instead."
              {...fieldProps}
            />
          </div>

          <div className="commission-form__grid commission-form__grid--2">
            <Input
              id={id('city')}
              name={sizing ? undefined : 'city'}
              label="City"
              required
              value={form.city}
              onChange={change('city')}
              {...errProps('city')}
              autoComplete={sizing ? 'off' : 'address-level2'}
              placeholder="Calgary"
              maxLength={commissionFieldMaxLength.city}
              {...fieldProps}
            />
            <Select
              id={id('province')}
              name={sizing ? undefined : 'province'}
              label="Province / territory"
              required
              value={form.province}
              onChange={change('province')}
              {...errProps('province')}
              placeholder="Select a province"
              options={canadianProvinceOptions}
              tabIndex={sizing ? -1 : undefined}
            />
          </div>
        </>
      ) : null}

      {stepId === 'project' ? (
        <>
          <div className="commission-form__group">
            <Select
              id={id('pieceType')}
              name={sizing ? undefined : 'pieceType'}
              label="Type of piece"
              required
              value={form.pieceType}
              onChange={change('pieceType')}
              {...errProps('pieceType')}
              placeholder="Select a type"
              options={pieceTypeOptions}
              hint="Choose the closest match for your project."
              tabIndex={sizing ? -1 : undefined}
            />

            <FormReveal open={pieceTypeOpen}>
              <Input
                id={id('pieceTypeOther')}
                name={sizing ? undefined : 'pieceTypeOther'}
                label="Describe the piece"
                required
                value={form.pieceTypeOther}
                onChange={change('pieceTypeOther')}
                {...errProps('pieceTypeOther')}
                placeholder="e.g. bench, shelf, custom furniture"
                maxLength={commissionFieldMaxLength.pieceTypeOther}
                {...fieldProps}
              />
            </FormReveal>
          </div>

          <div className="commission-form__grid commission-form__grid--2">
            <Select
              id={id('environment')}
              name={sizing ? undefined : 'environment'}
              label="Environment"
              required
              value={form.environment}
              onChange={change('environment')}
              {...errProps('environment')}
              placeholder="Select an environment"
              options={environmentOptions}
              hint="Indoor or outdoor use affects materials."
              tabIndex={sizing ? -1 : undefined}
            />
            <Select
              id={id('mounting')}
              name={sizing ? undefined : 'mounting'}
              label="Mounting"
              required
              value={form.mounting}
              onChange={change('mounting')}
              {...errProps('mounting')}
              placeholder="Select a preference"
              options={mountingOptions}
              hint="How the piece will sit or hang."
              tabIndex={sizing ? -1 : undefined}
            />
          </div>

          <div className="commission-form__group">
            <Select
              id={id('shape')}
              name={sizing ? undefined : 'shape'}
              label="Shape"
              required
              value={form.shape}
              onChange={change('shape')}
              {...errProps('shape')}
              placeholder="Select a shape"
              options={shapeOptions}
              hint="Approximate size is fine if you are unsure."
              tabIndex={sizing ? -1 : undefined}
            />

            <FormReveal open={rectangleOpen}>
              <div className="commission-form__grid commission-form__grid--dims">
                <Input
                  id={id('width')}
                  name={sizing ? undefined : 'width'}
                  type="number"
                  inputMode="decimal"
                  label="Width"
                  required
                  value={form.width}
                  onChange={change('width')}
                  {...errProps('width')}
                  placeholder="24"
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.width}
                  {...fieldProps}
                />
                <Input
                  id={id('height')}
                  name={sizing ? undefined : 'height'}
                  type="number"
                  inputMode="decimal"
                  label="Height"
                  required
                  value={form.height}
                  onChange={change('height')}
                  {...errProps('height')}
                  placeholder="36"
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.height}
                  {...fieldProps}
                />
                <Select
                  id={id('dimUnit')}
                  name={sizing ? undefined : 'dimUnit'}
                  label="Unit"
                  required
                  value={form.dimUnit}
                  onChange={change('dimUnit')}
                  options={dimUnitOptions}
                  tabIndex={sizing ? -1 : undefined}
                />
              </div>
            </FormReveal>

            <FormReveal open={circleOpen}>
              <div className="commission-form__grid commission-form__grid--dims-circle">
                <Input
                  id={id('diameter')}
                  name={sizing ? undefined : 'diameter'}
                  type="number"
                  inputMode="decimal"
                  label="Diameter"
                  required
                  value={form.diameter}
                  onChange={change('diameter')}
                  {...errProps('diameter')}
                  placeholder="48"
                  min={0}
                  step="any"
                  maxLength={commissionFieldMaxLength.diameter}
                  {...fieldProps}
                />
                <Select
                  id={id('dimUnit-circle')}
                  name={sizing ? undefined : 'dimUnit'}
                  label="Unit"
                  required
                  value={form.dimUnit}
                  onChange={change('dimUnit')}
                  options={dimUnitOptions}
                  tabIndex={sizing ? -1 : undefined}
                />
              </div>
            </FormReveal>
          </div>

          <div className="commission-form__group">
            <Select
              id={id('timeline')}
              name={sizing ? undefined : 'timeline'}
              label="Timeline"
              required
              value={form.timeline}
              onChange={change('timeline')}
              {...errProps('timeline')}
              placeholder="Select a timeline"
              options={timelineOptions}
              hint="When you need the finished piece."
              tabIndex={sizing ? -1 : undefined}
            />

            <FormReveal open={timelineOpen}>
              <Input
                id={id('timelineDate')}
                name={sizing ? undefined : 'timelineDate'}
                type="date"
                label="Needed by"
                required
                value={form.timelineDate}
                min={minTimelineDate}
                onChange={change('timelineDate')}
                {...errProps('timelineDate')}
                hint="Choose the latest date that still works."
                {...fieldProps}
              />
            </FormReveal>
          </div>

          <Select
            id={id('budgetRange')}
            name={sizing ? undefined : 'budgetRange'}
            label="Budget range"
            value={form.budgetRange}
            onChange={change('budgetRange')}
            options={budgetOptions}
            hint="Optional. Helps me suggest options in range."
            tabIndex={sizing ? -1 : undefined}
          />
        </>
      ) : null}

      {stepId === 'brief' ? (
        <>
          <Textarea
            id={id('inspiration')}
            name={sizing ? undefined : 'inspiration'}
            label="Inspiration"
            value={form.inspiration}
            onChange={change('inspiration')}
            {...errProps('inspiration')}
            placeholder="Warm wood tones, calm river-like epoxy, something quiet for the living room…"
            maxLength={commissionFieldMaxLength.inspiration}
            hint="Optional. Describe moods, styles, or pieces you like."
            {...fieldProps}
          />

          <div className="form-field">
            <label htmlFor={attachmentsInputId} className="form-field__label">
              Attachments
            </label>
            <p id={`${attachmentsInputId}-hint`} className="form-field__hint">
              Optional. PNG or JPEG images only, up to {commissionFieldMaxLength.attachments}{' '}
              files.
            </p>
            <input
              id={attachmentsInputId}
              name={sizing ? undefined : 'attachments'}
              type="file"
              accept={commissionAttachmentAccept}
              multiple
              onChange={sizing ? noopChange : onAttachmentsChange}
              tabIndex={sizing ? -1 : undefined}
              aria-invalid={attachmentError ? true : undefined}
              aria-describedby={`${attachmentsInputId}-hint${
                attachmentError ? ` ${attachmentsInputId}-error` : ''
              }`}
              className={`field-control form-field__input form-field__input--file ${
                attachmentError ? 'field-control--invalid' : ''
              }`}
            />
            {attachments.length > 0 ? (
              <ul className="commission-form__attachments" aria-label="Selected attachments">
                {attachments.map((file, index) => (
                  <li key={`${file.name}-${file.size}-${index}`} className="commission-form__attachment">
                    <span className="commission-form__attachment-name">{file.name}</span>
                    {sizing ? (
                      <span className="commission-form__attachment-remove field-control">Remove</span>
                    ) : (
                      <button
                        type="button"
                        className="commission-form__attachment-remove field-control"
                        onClick={() => onRemoveAttachment?.(index)}
                      >
                        Remove
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            ) : null}
            {attachmentError ? (
              <p id={`${attachmentsInputId}-error`} className="form-field-error" role="alert">
                <span className="form-field-error__icon" aria-hidden>
                  !
                </span>
                {attachmentError}
              </p>
            ) : null}
          </div>

          <Textarea
            id={id('constraints')}
            name={sizing ? undefined : 'constraints'}
            label="Must-haves & avoid"
            value={form.constraints}
            onChange={change('constraints')}
            {...errProps('constraints')}
            placeholder="Wood tones to keep or avoid, epoxy yes/no, natural cracks, etc."
            maxLength={commissionFieldMaxLength.constraints}
            hint="Optional. Note materials, colors, or details to include or avoid."
            {...fieldProps}
          />
          <Textarea
            id={id('description')}
            name={sizing ? undefined : 'description'}
            label="Project vision"
            required
            value={form.description}
            onChange={change('description')}
            {...errProps('description')}
            placeholder="Tell me about the space, purpose, and the feeling you want the piece to evoke."
            showCount
            maxLength={commissionFieldMaxLength.description}
            hint="Describe the space, purpose, and feeling you want."
            {...fieldProps}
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
  sizing = false,
  onBack,
  onContinue,
  onSubmit,
}: {
  currentStep: number
  isLastStep: boolean
  loading?: boolean
  sizing?: boolean
  onBack?: () => void
  onContinue?: () => void
  onSubmit?: () => void
}) {
  const showBack = currentStep > 0
  const primaryLabel = isLastStep
    ? loading && !sizing
      ? 'Submitting…'
      : 'Submit request'
    : 'Continue →'

  return (
    <div className="commission-form__actions">
      {showBack ? (
        sizing ? (
          <div className="btn-pill btn-pill--secondary commission-form__back" aria-hidden>
            ← Back
          </div>
        ) : (
          <Button
            type="button"
            variant="secondary"
            className="commission-form__back"
            onClick={onBack}
            disabled={loading}
          >
            ← Back
          </Button>
        )
      ) : (
        <span className="commission-form__actions-spacer" aria-hidden />
      )}

      {sizing ? (
        <div
          className={`btn-pill btn-pill--primary ${
            isLastStep ? 'commission-form__submit' : 'commission-form__continue'
          }`}
          aria-hidden
        >
          {primaryLabel}
        </div>
      ) : (
        // Keep type="button" so Continue→Submit re-render cannot submit mid-click.
        <Button
          type="button"
          className={isLastStep ? 'commission-form__submit' : 'commission-form__continue'}
          onClick={isLastStep ? onSubmit : onContinue}
          disabled={loading}
        >
          {primaryLabel}
        </Button>
      )}
    </div>
  )
}

export default function CommissionForm() {
  const [form, setForm] = useState<CommissionFormData>(initialForm)
  const [attachments, setAttachments] = useState<File[]>([])
  const [attachmentError, setAttachmentError] = useState<string | undefined>()
  const [errors, setErrors] = useState<CommissionFormErrors>({})
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const attachmentsInputId = useId()
  const sizerAttachmentsInputId = useId()
  const stepTitleId = 'commission-step-title'

  const activeStep = commissionSteps[currentStep]
  const isLastStep = currentStep === commissionSteps.length - 1
  const progressPercent = ((currentStep + 1) / commissionSteps.length) * 100
  const minTimelineDate = todayDateInputValue()

  // Empty field values so the sizer always reserves error slots for visible fields.
  // Reveal drivers mirror the live form so closed subgroups do not add height.
  const sizeForm: CommissionFormData = {
    ...initialForm,
    pieceType: form.pieceType,
    shape: form.shape,
    timeline: form.timeline,
    dimUnit: form.dimUnit || 'in',
  }
  const sizeErrors = validateCommissionStep(currentStep, sizeForm)
  const sizeAttachmentError =
    activeStep.id === 'brief' ? BRIEF_SIZE_ATTACHMENT_ERROR : undefined

  function focusStepTitle() {
    window.requestAnimationFrame(() => {
      document.getElementById(stepTitleId)?.focus()
    })
  }

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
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

  function handleAttachmentsChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])
    const next = [...attachments]

    for (const file of selected) {
      if (next.some((existing) => existing.name === file.name && existing.size === file.size)) {
        continue
      }
      next.push(file)
    }

    const validationError = validateCommissionAttachments(next)
    if (validationError) {
      setAttachmentError(validationError)
      event.target.value = ''
      return
    }

    setAttachments(next)
    setAttachmentError(undefined)
    setSubmitError(null)
    event.target.value = ''
  }

  function removeAttachment(index: number) {
    setAttachments((previous) => previous.filter((_, fileIndex) => fileIndex !== index))
    setAttachmentError(undefined)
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

  function validateCurrentStep(): boolean {
    const stepErrors = validateCommissionStep(currentStep, form)
    const briefAttachmentError =
      activeStep.id === 'brief' ? validateCommissionAttachments(attachments) : undefined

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

  function handleContinue() {
    if (!validateCurrentStep()) return
    setErrors({})
    setAttachmentError(undefined)
    setCurrentStep((step) => Math.min(commissionSteps.length - 1, step + 1))
    focusStepTitle()
  }

  function handleFormKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Enter') return

    const tagName = (event.target as HTMLElement).tagName
    if (tagName === 'TEXTAREA' || tagName === 'BUTTON') return

    // No type="submit" control — Enter must advance or submit explicitly.
    event.preventDefault()
    if (isLastStep) {
      void handleFinalSubmit()
    } else {
      handleContinue()
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isLastStep) {
      handleContinue()
      return
    }
    void handleFinalSubmit()
  }

  async function handleFinalSubmit() {
    if (!validateCurrentStep()) return

    const validationErrors = validateCommissionForm(form)
    const attachmentsValidationError = validateCommissionAttachments(attachments)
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
      await submitCommission(mapCommissionFormToApi(form, attachments))
      setSuccess(true)
    } catch {
      setSubmitError(
        "Couldn't submit your request. Check that the API is running and try again.",
      )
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
          Thank you for your commission brief. I&apos;ll review your project details and respond
          within a few business days.
        </p>
      </div>
    )
  }

  const stepFieldsShared = {
    stepId: activeStep.id,
    minTimelineDate,
  }

  return (
    <div className="commission-form-shell">
      <nav className="commission-stepper" aria-label="Commission form progress">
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
        className="commission-form"
        aria-busy={loading}
      >
        <header className="commission-form__header">
          <p className="subheading">
            Step {currentStep + 1} of {commissionSteps.length}
          </p>
          <h2
            id={stepTitleId}
            className="commission-form__title font-display"
            tabIndex={-1}
          >
            {activeStep.title}
          </h2>
          <p className="commission-form__description">{activeStep.description}</p>
        </header>

        {submitError ? (
          <div className="commission-form-error-banner" role="alert">
            <p>{submitError}</p>
          </div>
        ) : null}

        <FormStableBody
          sizer={
            <>
              <div className="commission-form__fields">
                <CommissionStepFields
                  {...stepFieldsShared}
                  form={sizeForm}
                  errors={sizeErrors}
                  attachmentError={sizeAttachmentError}
                  attachments={[]}
                  attachmentsInputId={sizerAttachmentsInputId}
                  sizing
                />
              </div>
              <CommissionFormActions
                currentStep={currentStep}
                isLastStep={isLastStep}
                sizing
              />
            </>
          }
        >
          <fieldset className="commission-form__fields" disabled={loading}>
            <CommissionStepFields
              {...stepFieldsShared}
              form={form}
              errors={errors}
              attachmentError={attachmentError}
              attachments={attachments}
              attachmentsInputId={attachmentsInputId}
              onFieldChange={updateField}
              onAttachmentsChange={handleAttachmentsChange}
              onRemoveAttachment={removeAttachment}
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
        </FormStableBody>
      </form>
    </div>
  )
}
