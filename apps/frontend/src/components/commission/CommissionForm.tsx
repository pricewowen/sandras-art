'use client'

import { Button } from '@/components/ui/Button'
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
  const stepTitleId = 'commission-step-title'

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

    // Keep Enter from submitting early steps (and focusing later fields after remount).
    if (!isLastStep) {
      event.preventDefault()
      handleContinue()
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isLastStep) {
      handleContinue()
      return
    }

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
          Thank you for your commission brief. Sandra will review your project details and
          respond within a few business days.
        </p>
      </div>
    )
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

        <fieldset className="commission-form__fields" disabled={loading}>
          {activeStep.id === 'contact' ? (
            <>
              <div className="commission-form__grid commission-form__grid--2">
                <Input
                  id="firstName"
                  name="firstName"
                  label="First name"
                  required
                  value={form.firstName}
                  onChange={(event) => updateField('firstName', event.target.value)}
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
                  onChange={(event) => updateField('lastName', event.target.value)}
                  error={errors.lastName}
                  autoComplete="family-name"
                  maxLength={commissionFieldMaxLength.lastName}
                />
              </div>

              <div className="commission-form__grid commission-form__grid--2">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  label="Email"
                  required
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  error={errors.email}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  maxLength={commissionFieldMaxLength.email}
                  hint="Primary contact for quotes and project updates."
                />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  label="Phone"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  error={errors.phone}
                  autoComplete="tel"
                  placeholder="(403) 555-1234"
                  maxLength={commissionFieldMaxLength.phone}
                  hint="Optional. If included, this will be used instead."
                />
              </div>

              <div className="commission-form__grid commission-form__grid--2">
                <Input
                  id="city"
                  name="city"
                  label="City"
                  required
                  value={form.city}
                  onChange={(event) => updateField('city', event.target.value)}
                  error={errors.city}
                  autoComplete="address-level2"
                  placeholder="Calgary"
                  maxLength={commissionFieldMaxLength.city}
                />
                <Select
                  id="province"
                  name="province"
                  label="Province / territory"
                  required
                  value={form.province}
                  onChange={(event) => updateField('province', event.target.value)}
                  error={errors.province}
                  placeholder="Select a province"
                  options={canadianProvinceOptions}
                />
              </div>
            </>
          ) : null}

          {activeStep.id === 'project' ? (
            <>
              <div className="commission-form__group">
                <Select
                  id="pieceType"
                  name="pieceType"
                  label="Type of piece"
                  required
                  value={form.pieceType}
                  onChange={(event) => updateField('pieceType', event.target.value)}
                  error={errors.pieceType}
                  placeholder="Select a type"
                  options={pieceTypeOptions}
                  hint="Choose the closest match for your project."
                />

                <FormReveal open={form.pieceType === 'other'}>
                  <Input
                    id="pieceTypeOther"
                    name="pieceTypeOther"
                    label="Describe the piece"
                    required
                    value={form.pieceTypeOther}
                    onChange={(event) => updateField('pieceTypeOther', event.target.value)}
                    error={errors.pieceTypeOther}
                    placeholder="e.g. bench, shelf, custom furniture"
                    maxLength={commissionFieldMaxLength.pieceTypeOther}
                  />
                </FormReveal>
              </div>

              <div className="commission-form__grid commission-form__grid--2">
                <Select
                  id="environment"
                  name="environment"
                  label="Environment"
                  required
                  value={form.environment}
                  onChange={(event) => updateField('environment', event.target.value)}
                  error={errors.environment}
                  placeholder="Select an environment"
                  options={environmentOptions}
                  hint="Indoor or outdoor use affects materials."
                />
                <Select
                  id="mounting"
                  name="mounting"
                  label="Mounting"
                  required
                  value={form.mounting}
                  onChange={(event) => updateField('mounting', event.target.value)}
                  error={errors.mounting}
                  placeholder="Select a preference"
                  options={mountingOptions}
                  hint="How the piece will sit or hang."
                />
              </div>

              <div className="commission-form__group">
                <Select
                  id="shape"
                  name="shape"
                  label="Shape"
                  required
                  value={form.shape}
                  onChange={(event) => updateField('shape', event.target.value)}
                  error={errors.shape}
                  placeholder="Select a shape"
                  options={shapeOptions}
                  hint="Approximate size is fine if you are unsure."
                />

                <FormReveal open={form.shape === 'rectangle'}>
                  <div className="commission-form__grid commission-form__grid--dims">
                    <Input
                      id="width"
                      name="width"
                      type="number"
                      inputMode="decimal"
                      label="Width"
                      required
                      value={form.width}
                      onChange={(event) => updateField('width', event.target.value)}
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
                      onChange={(event) => updateField('height', event.target.value)}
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
                      onChange={(event) => updateField('dimUnit', event.target.value)}
                      options={dimUnitOptions}
                    />
                  </div>
                </FormReveal>

                <FormReveal open={form.shape === 'circle'}>
                  <div className="commission-form__grid commission-form__grid--dims-circle">
                    <Input
                      id="diameter"
                      name="diameter"
                      type="number"
                      inputMode="decimal"
                      label="Diameter"
                      required
                      value={form.diameter}
                      onChange={(event) => updateField('diameter', event.target.value)}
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
                      onChange={(event) => updateField('dimUnit', event.target.value)}
                      options={dimUnitOptions}
                    />
                  </div>
                </FormReveal>
              </div>

              <div className="commission-form__group">
                <Select
                  id="timeline"
                  name="timeline"
                  label="Timeline"
                  required
                  value={form.timeline}
                  onChange={(event) => updateField('timeline', event.target.value)}
                  error={errors.timeline}
                  placeholder="Select a timeline"
                  options={timelineOptions}
                  hint="When you need the finished piece."
                />

                <FormReveal open={form.timeline === 'specific-date'}>
                  <Input
                    id="timelineDate"
                    name="timelineDate"
                    type="date"
                    label="Needed by"
                    required
                    value={form.timelineDate}
                    min={minTimelineDate}
                    onChange={(event) => updateField('timelineDate', event.target.value)}
                    error={errors.timelineDate}
                    hint="Choose the latest date that still works."
                  />
                </FormReveal>
              </div>

              <Select
                id="budgetRange"
                name="budgetRange"
                label="Budget range"
                value={form.budgetRange}
                onChange={(event) => updateField('budgetRange', event.target.value)}
                options={budgetOptions}
                hint="Optional. Helps Sandra suggest options in range."
              />
            </>
          ) : null}

          {activeStep.id === 'brief' ? (
            <>
              <Textarea
                id="inspiration"
                name="inspiration"
                label="Inspiration"
                value={form.inspiration}
                onChange={(event) => updateField('inspiration', event.target.value)}
                error={errors.inspiration}
                placeholder="Warm wood tones, calm river-like epoxy, something quiet for the living room…"
                maxLength={commissionFieldMaxLength.inspiration}
                hint="Optional. Describe moods, styles, or pieces you like."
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
                  name="attachments"
                  type="file"
                  accept={commissionAttachmentAccept}
                  multiple
                  onChange={handleAttachmentsChange}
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
                        <button
                          type="button"
                          className="commission-form__attachment-remove field-control"
                          onClick={() => removeAttachment(index)}
                        >
                          Remove
                        </button>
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
                id="constraints"
                name="constraints"
                label="Must-haves & avoid"
                value={form.constraints}
                onChange={(event) => updateField('constraints', event.target.value)}
                error={errors.constraints}
                placeholder="Wood tones to keep or avoid, epoxy yes/no, natural cracks, etc."
                maxLength={commissionFieldMaxLength.constraints}
                hint="Optional. Note materials, colors, or details to include or avoid."
              />
              <Textarea
                id="description"
                name="description"
                label="Project vision"
                required
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                error={errors.description}
                placeholder="Tell Sandra about the space, purpose, and the feeling you want the piece to evoke."
                showCount
                maxLength={commissionFieldMaxLength.description}
                hint="Describe the space, purpose, and feeling you want."
              />
            </>
          ) : null}
        </fieldset>

        <div className="commission-form__actions">
          {currentStep > 0 ? (
            <Button
              type="button"
              variant="secondary"
              className="commission-form__back"
              onClick={handleBack}
              disabled={loading}
            >
              ← Back
            </Button>
          ) : (
            <span className="commission-form__actions-spacer" aria-hidden />
          )}

          {isLastStep ? (
            <Button type="submit" disabled={loading} className="commission-form__submit">
              {loading ? 'Submitting…' : 'Submit request'}
            </Button>
          ) : (
            <Button
              type="button"
              className="commission-form__continue"
              onClick={handleContinue}
              disabled={loading}
            >
              Continue →
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
