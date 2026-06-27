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
  commissionFieldLabels,
  commissionSteps,
  getStepIndexForField,
  hasErrors,
  validateCommissionField,
  validateCommissionForm,
  validateCommissionStep,
} from '@/lib/validation/commission'
import { FormEvent, useEffect, useRef, useState } from 'react'

const initialForm: CommissionFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  pieceType: '',
  dimensions: '',
  stylePreferences: '',
  colorPreferences: '',
  timeline: '',
  budgetRange: '',
  description: '',
}

const pieceTypeOptions = [
  { value: 'wall-art', label: 'Wall art panel' },
  { value: 'table', label: 'Table / tabletop' },
  { value: 'installation', label: 'Custom installation' },
  { value: 'other', label: 'Other' },
]

const timelineOptions = [
  { value: 'flexible', label: 'Flexible' },
  { value: '1-3-months', label: '1 to 3 months' },
  { value: '3-6-months', label: '3 to 6 months' },
  { value: '6-plus-months', label: '6+ months' },
]

const budgetOptions = [
  { value: '', label: 'Select a range (optional)' },
  { value: 'under-300', label: 'Under $300' },
  { value: '300-600', label: '$300 to $600' },
  { value: '600-1000', label: '$600 to $1,000' },
  { value: '1000-plus', label: '$1,000+' },
  { value: 'unsure', label: 'Not sure yet' },
]

export default function CommissionForm() {
  const [form, setForm] = useState<CommissionFormData>(initialForm)
  const [errors, setErrors] = useState<CommissionFormErrors>({})
  const [touched, setTouched] = useState<Partial<Record<keyof CommissionFormData, boolean>>>({})
  const [currentStep, setCurrentStep] = useState(0)
  const [stepSubmitted, setStepSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const summaryRef = useRef<HTMLDivElement>(null)

  const activeStep = commissionSteps[currentStep]
  const isLastStep = currentStep === commissionSteps.length - 1
  const progressPercent = ((currentStep + 1) / commissionSteps.length) * 100

  const stepErrorEntries = Object.entries(errors).filter(([field]) =>
    activeStep.fields.includes(field as keyof CommissionFormData),
  ) as [keyof CommissionFormData, string][]

  const showStepSummary = stepSubmitted && stepErrorEntries.length > 0

  useEffect(() => {
    if (showStepSummary && summaryRef.current) {
      summaryRef.current.focus()
    }
  }, [showStepSummary, currentStep])

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setSubmitError(null)

    if (touched[key] || stepSubmitted) {
      const fieldError = validateCommissionField(key, value)
      setErrors((previous) => {
        const next = { ...previous }
        if (fieldError) next[key] = fieldError
        else delete next[key]
        return next
      })
    }
  }

  function handleBlur(key: keyof CommissionFormData) {
    setTouched((previous) => ({ ...previous, [key]: true }))
    const fieldError = validateCommissionField(key, form[key])
    setErrors((previous) => {
      const next = { ...previous }
      if (fieldError) next[key] = fieldError
      else delete next[key]
      return next
    })
  }

  function focusField(key: keyof CommissionFormData) {
    const stepIndex = getStepIndexForField(key)
    if (stepIndex >= 0 && stepIndex !== currentStep) {
      setCurrentStep(stepIndex)
      setStepSubmitted(true)
    }
    window.requestAnimationFrame(() => {
      document.getElementById(key)?.focus()
    })
  }

  function validateCurrentStep(): boolean {
    setStepSubmitted(true)
    const stepErrors = validateCommissionStep(currentStep, form)
    if (hasErrors(stepErrors)) {
      setErrors((previous) => ({ ...previous, ...stepErrors }))
      return false
    }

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
    setStepSubmitted(false)
    setSubmitError(null)
    setCurrentStep((step) => Math.max(0, step - 1))
  }

  function handleContinue() {
    if (!validateCurrentStep()) return
    setStepSubmitted(false)
    setCurrentStep((step) => Math.min(commissionSteps.length - 1, step + 1))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!validateCurrentStep()) return

    const validationErrors = validateCommissionForm(form)
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors)
      setStepSubmitted(true)
      const firstErrorField = Object.keys(validationErrors)[0] as keyof CommissionFormData
      if (firstErrorField) {
        const stepIndex = getStepIndexForField(firstErrorField)
        if (stepIndex >= 0) setCurrentStep(stepIndex)
        focusField(firstErrorField)
      }
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      await submitCommission(mapCommissionFormToApi(form))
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
          respond by email within a few business days.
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
        noValidate
        className="commission-form"
        aria-busy={loading}
      >
        <header className="commission-form__header">
          <p className="subheading">Step {currentStep + 1} of {commissionSteps.length}</p>
          <h2 className="commission-form__title font-display">{activeStep.title}</h2>
          <p className="commission-form__description">{activeStep.description}</p>
        </header>

        {submitError ? (
          <div className="commission-form-error-banner" role="alert">
            <p>{submitError}</p>
          </div>
        ) : null}

        {showStepSummary ? (
          <div
            ref={summaryRef}
            className="sign-in-error-summary commission-form__summary"
            role="alert"
            tabIndex={-1}
          >
            <p className="sign-in-error-summary__title">Please fix the following:</p>
            <ul className="sign-in-error-summary__list">
              {stepErrorEntries.map(([field, message]) => (
                <li key={field}>
                  <button
                    type="button"
                    className="sign-in-error-summary__link field-control"
                    onClick={() => focusField(field)}
                  >
                    <span className="sign-in-error-summary__field">
                      {commissionFieldLabels[field]}:
                    </span>{' '}
                    {message}
                  </button>
                </li>
              ))}
            </ul>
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
                  onBlur={() => handleBlur('firstName')}
                  error={errors.firstName}
                  autoComplete="given-name"
                />
                <Input
                  id="lastName"
                  name="lastName"
                  label="Last name"
                  required
                  value={form.lastName}
                  onChange={(event) => updateField('lastName', event.target.value)}
                  onBlur={() => handleBlur('lastName')}
                  error={errors.lastName}
                  autoComplete="family-name"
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
                  onBlur={() => handleBlur('email')}
                  error={errors.email}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  hint="Sandra will reply to this address with next steps."
                />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  label="Phone"
                  required
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  onBlur={() => handleBlur('phone')}
                  error={errors.phone}
                  autoComplete="tel"
                  placeholder="(403) 555-1234"
                />
              </div>
              <Input
                id="city"
                name="city"
                label="City / location"
                required
                value={form.city}
                onChange={(event) => updateField('city', event.target.value)}
                onBlur={() => handleBlur('city')}
                error={errors.city}
                autoComplete="address-level2"
                placeholder="Calgary, AB"
                hint="Helps Sandra plan studio visits, delivery, or installation."
              />
            </>
          ) : null}

          {activeStep.id === 'project' ? (
            <>
              <Select
                id="pieceType"
                name="pieceType"
                label="Type of piece"
                required
                value={form.pieceType}
                onChange={(event) => updateField('pieceType', event.target.value)}
                onBlur={() => handleBlur('pieceType')}
                error={errors.pieceType}
                placeholder="Select a type"
                options={pieceTypeOptions}
                hint="Wall panels, tabletops, and installations each have different considerations."
              />
              <Input
                id="dimensions"
                name="dimensions"
                label="Dimensions"
                required
                value={form.dimensions}
                onChange={(event) => updateField('dimensions', event.target.value)}
                onBlur={() => handleBlur('dimensions')}
                error={errors.dimensions}
                placeholder="e.g. 24 × 36 in or 48 in diameter"
                hint="Approximate size is fine. Sandra can advise during consultation."
              />
              <div className="commission-form__grid commission-form__grid--2">
                <Select
                  id="timeline"
                  name="timeline"
                  label="Timeline"
                  required
                  value={form.timeline}
                  onChange={(event) => updateField('timeline', event.target.value)}
                  onBlur={() => handleBlur('timeline')}
                  error={errors.timeline}
                  placeholder="Select a timeline"
                  options={timelineOptions}
                />
                <Select
                  id="budgetRange"
                  name="budgetRange"
                  label="Budget range"
                  value={form.budgetRange}
                  onChange={(event) => updateField('budgetRange', event.target.value)}
                  options={budgetOptions}
                  hint="Optional. Typical commissions range from $150 to $600+."
                />
              </div>
            </>
          ) : null}

          {activeStep.id === 'brief' ? (
            <>
              <div className="commission-form__grid commission-form__grid--2">
                <Textarea
                  id="stylePreferences"
                  name="stylePreferences"
                  label="Style preferences"
                  value={form.stylePreferences}
                  onChange={(event) => updateField('stylePreferences', event.target.value)}
                  onBlur={() => handleBlur('stylePreferences')}
                  error={errors.stylePreferences}
                  placeholder="Organic flow, geometric, minimal, rustic…"
                  hint="Optional. Describe patterns, mood, or inspiration."
                />
                <Textarea
                  id="colorPreferences"
                  name="colorPreferences"
                  label="Color preferences"
                  value={form.colorPreferences}
                  onChange={(event) => updateField('colorPreferences', event.target.value)}
                  onBlur={() => handleBlur('colorPreferences')}
                  error={errors.colorPreferences}
                  placeholder="Warm browns, walnut tones, epoxy accents…"
                  hint="Optional. Natural wood tones vary. Share any goals or limits."
                />
              </div>
              <Textarea
                id="description"
                name="description"
                label="Project description"
                required
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                onBlur={() => handleBlur('description')}
                error={errors.description}
                placeholder="Tell Sandra about the space, purpose, installation context, and the feeling you want the piece to evoke."
                hint="The more detail you share upfront, the smoother the process will be."
                showCount
                maxLength={2000}
              />
            </>
          ) : null}
        </fieldset>

        <div className="commission-form__actions">
          {currentStep > 0 ? (
            <Button
              type="button"
              variant="secondary"
              className="commission-form__back field-control"
              onClick={handleBack}
              disabled={loading}
            >
              Back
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
              Continue
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
