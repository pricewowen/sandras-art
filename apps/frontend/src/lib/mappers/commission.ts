import type { CommissionRequest } from '@/types'
import { FieldLimits } from '@/lib/validation/fieldLimits'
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

function clamp(value: string, max: number) {
  return value.length <= max ? value : value.slice(0, max)
}

function formatCommissionDimensions(form: CommissionFormData): string | undefined {
  const unit = unitLabel(form.dimUnit || 'in')

  if (form.shape === 'circle') {
    const diameter = form.diameter.trim()
    if (!diameter) return undefined
    return clamp(`Circle Ø ${diameter} ${unit}`, FieldLimits.dimensions)
  }

  if (form.shape === 'rectangle') {
    const width = form.width.trim()
    const height = form.height.trim()
    if (!width || !height) return undefined
    return clamp(`Rectangle ${width} × ${height} ${unit}`, FieldLimits.dimensions)
  }

  return undefined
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
    return clamp(`Needed by ${label}`, FieldLimits.timeline)
  }

  return clamp(optionLabel(timelineOptions, form.timeline), FieldLimits.timeline)
}

export function mapCommissionFormToApi(
  form: CommissionFormData,
  attachments: File[] = [],
): CommissionRequest {
  const city = form.city.trim()
  const province = form.province.trim()
  const location = province ? `${city}, ${provinceLabel(province)}` : city
  const phoneProvided = hasPhoneNumber(form.phone)
  const dimensions = formatCommissionDimensions(form)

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

  const description = clamp(
    `${projectContext}\n\n${form.description.trim()}`,
    FieldLimits.textLong,
  )

  return {
    firstName: clamp(form.firstName.trim(), FieldLimits.name),
    lastName: clamp(form.lastName.trim(), FieldLimits.name),
    email: clamp(form.email.trim(), FieldLimits.email),
    phone: phoneProvided
      ? clamp(form.phone.trim(), FieldLimits.phone)
      : undefined,
    city: clamp(location, FieldLimits.city),
    pieceType:
      form.pieceType === 'other'
        ? clamp(`Other: ${form.pieceTypeOther.trim()}`, FieldLimits.pieceType)
        : clamp(optionLabel(pieceTypeOptions, form.pieceType), FieldLimits.pieceType),
    dimensions,
    stylePreferences: form.inspiration.trim()
      ? clamp(form.inspiration.trim(), FieldLimits.textLong)
      : undefined,
    colorPreferences: form.constraints.trim()
      ? clamp(form.constraints.trim(), FieldLimits.textLong)
      : undefined,
    timeline: formatCommissionTimeline(form),
    budgetRange:
      form.budgetRange.trim()
        ? clamp(optionLabel(budgetOptions, form.budgetRange), FieldLimits.budgetRange)
        : undefined,
    description,
  }
}
