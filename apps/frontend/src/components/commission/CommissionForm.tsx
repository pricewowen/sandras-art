'use client'

import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import {
  CommissionFormData,
  CommissionFormErrors,
  hasErrors,
  validateCommissionForm,
} from '@/lib/validation/commission'
import { submitCommission } from '@/lib/api'
import { mapCommissionFormToApi } from '@/lib/mappers/commission'
import { FormEvent, useState } from 'react'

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
  { value: '1-3-months', label: '1 – 3 months' },
  { value: '3-6-months', label: '3 – 6 months' },
  { value: '6-plus-months', label: '6+ months' },
]

export default function CommissionForm() {
  const [form, setForm] = useState<CommissionFormData>(initialForm)
  const [errors, setErrors] = useState<CommissionFormErrors>({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function updateField<K extends keyof CommissionFormData>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }))
    setSubmitError(null)
    setErrors((prev) => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validationErrors = validateCommissionForm(form)
    if (hasErrors(validationErrors)) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    setSubmitError(null)

    try {
      await submitCommission(mapCommissionFormToApi(form))
      setSuccess(true)
    } catch {
      setSubmitError("Couldn't submit your request. Check that the API is running and try again.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div
        className="card-border p-8"
        role="status"
        aria-live="polite"
      >
        <h2 className="font-display text-2xl">Thank you for your request</h2>
        <p className="mt-4 max-w-md text-base">
          Sandra will review your project details and respond by email within a
          few business days.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-12" aria-busy={loading}>
      {submitError ? (
        <div className="card-border border-red-600/30 p-4" role="alert">
          <p className="text-base">{submitError}</p>
        </div>
      ) : null}

      <fieldset className="space-y-6" disabled={loading}>
        <legend className="font-display text-2xl">Contact Information</legend>
        <div className="grid gap-6 md:grid-cols-2">
          <Input
            name="firstName"
            label="First name"
            required
            value={form.firstName}
            onChange={(e) => updateField('firstName', e.target.value)}
            error={errors.firstName}
            autoComplete="given-name"
          />
          <Input
            name="lastName"
            label="Last name"
            required
            value={form.lastName}
            onChange={(e) => updateField('lastName', e.target.value)}
            error={errors.lastName}
            autoComplete="family-name"
          />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Input
            name="email"
            type="email"
            label="Email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            error={errors.email}
            autoComplete="email"
            placeholder="you@example.com"
          />
          <Input
            name="phone"
            type="tel"
            label="Phone"
            required
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            error={errors.phone}
            autoComplete="tel"
          />
        </div>
        <Input
          name="city"
          label="City / location"
          required
          value={form.city}
          onChange={(e) => updateField('city', e.target.value)}
          error={errors.city}
          autoComplete="address-level2"
        />
      </fieldset>

      <fieldset className="space-y-6" disabled={loading}>
        <legend className="font-display text-2xl">Work Details</legend>
        <Select
          name="pieceType"
          label="Type of piece"
          required
          value={form.pieceType}
          onChange={(e) => updateField('pieceType', e.target.value)}
          error={errors.pieceType}
          placeholder="Select a type"
          options={pieceTypeOptions}
        />
        <Input
          name="dimensions"
          label="Dimensions"
          required
          value={form.dimensions}
          onChange={(e) => updateField('dimensions', e.target.value)}
          error={errors.dimensions}
          placeholder="e.g. 24 × 36 in"
        />
        <div className="grid gap-6 md:grid-cols-2">
          <Textarea
            name="stylePreferences"
            label="Style preferences"
            value={form.stylePreferences}
            onChange={(e) => updateField('stylePreferences', e.target.value)}
            error={errors.stylePreferences}
            placeholder="Organic flow, geometric, minimal…"
          />
          <Textarea
            name="colorPreferences"
            label="Color preferences"
            value={form.colorPreferences}
            onChange={(e) => updateField('colorPreferences', e.target.value)}
            error={errors.colorPreferences}
            placeholder="Warm browns, olive accents…"
          />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Select
            name="timeline"
            label="Timeline"
            required
            value={form.timeline}
            onChange={(e) => updateField('timeline', e.target.value)}
            error={errors.timeline}
            placeholder="Select a timeline"
            options={timelineOptions}
          />
          <Input
            name="budgetRange"
            label="Budget range"
            value={form.budgetRange}
            onChange={(e) => updateField('budgetRange', e.target.value)}
            error={errors.budgetRange}
            placeholder="Optional"
          />
        </div>
        <Textarea
          name="description"
          label="Project description"
          required
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          error={errors.description}
          placeholder="Tell Sandra about the space, purpose, and feel you are going for."
        />
      </fieldset>

      <Button type="submit" disabled={loading} className="w-full md:w-auto">
        {loading ? 'Submitting…' : 'Submit Request'}
      </Button>
    </form>
  )
}
