import type { CommissionRequest } from '@/types'
import {
  budgetOptions,
  canadianProvinceOptions,
  environmentOptions,
  hasPhoneNumber,
  mountingOptions,
  optionLabel,
  pieceTypeOptions,
  timelineOptions,
  type CommissionFormData,
} from '@/lib/validation/commission'

function provinceLabel(code: string) {
  return canadianProvinceOptions.find((option) => option.value === code)?.label ?? code
}

function unitLabel(unit: string) {
  return unit === 'cm' ? 'cm' : 'in'
}

function formatCommissionDimensions(form: CommissionFormData): string {
  const unit = unitLabel(form.dimUnit || 'in')

  if (form.shape === 'circle') {
    return `Circle Ø ${form.diameter.trim()} ${unit}`.slice(0, 100)
  }

  if (form.shape === 'rectangle') {
    return `Rectangle ${form.width.trim()} × ${form.height.trim()} ${unit}`.slice(0, 100)
  }

  return 'Size TBD'
}

function formatCommissionTimeline(form: CommissionFormData): string {
  if (form.timeline === 'specific-date' && form.timelineDate) {
    const date = new Date(`${form.timelineDate}T12:00:00`)
    const label = Number.isFinite(date.getTime())
      ? date.toLocaleDateString('en-CA', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })
      : form.timelineDate
    return `Needed by ${label}`.slice(0, 100)
  }

  return optionLabel(timelineOptions, form.timeline).slice(0, 100)
}

export function mapCommissionFormToApi(
  form: CommissionFormData,
  attachments: File[] = [],
): CommissionRequest {
  const city = form.city.trim()
  const province = form.province.trim()
  const location = province ? `${city}, ${provinceLabel(province)}` : city
  const phoneProvided = hasPhoneNumber(form.phone)

  const projectContext = [
    phoneProvided
      ? 'Primary contact: Phone (email on file as backup)'
      : 'Primary contact: Email',
    `Environment: ${optionLabel(environmentOptions, form.environment)}`,
    `Mounting: ${optionLabel(mountingOptions, form.mounting)}`,
    attachments.length > 0
      ? `Reference images selected: ${attachments.map((file) => file.name).join(', ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n')

  const description = `${projectContext}\n\n${form.description.trim()}`.slice(0, 2000)

  return {
    firstName: form.firstName.trim().slice(0, 25),
    lastName: form.lastName.trim().slice(0, 25),
    email: form.email.trim().slice(0, 50),
    phone: phoneProvided ? form.phone.trim().slice(0, 14) : 'not provided',
    city: location.slice(0, 100),
    pieceType:
      form.pieceType === 'other'
        ? `Other: ${form.pieceTypeOther.trim()}`.slice(0, 100)
        : optionLabel(pieceTypeOptions, form.pieceType).slice(0, 100),
    dimensions: formatCommissionDimensions(form),
    stylePreferences: form.inspiration.trim().slice(0, 2000) || undefined,
    colorPreferences: form.constraints.trim().slice(0, 2000) || undefined,
    timeline: formatCommissionTimeline(form),
    budgetRange:
      form.budgetRange.trim()
        ? optionLabel(budgetOptions, form.budgetRange).slice(0, 50)
        : undefined,
    description,
  }
}
