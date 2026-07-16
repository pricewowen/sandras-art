import type { CommissionRequest } from '@/types'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import {
  budgetOptions,
  canadianProvinceOptions,
  environmentOptions,
  mountingOptions,
  optionLabel,
  pieceTypeOptions,
  timelineOptions,
  type CommissionFormData,
} from '@/lib/validation/commission'
import {
  formatPhoneNumber,
  hasPhoneNumber,
} from '@/lib/formatPhoneNumber'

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

  // Pack shape and sizes into one dimensions string the commission API accepts.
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
  const provinceCode = form.province.trim()
  const phoneProvided = hasPhoneNumber(form.phone)
  const dimensions = formatCommissionDimensions(form)

  // Environment and mounting (and selected filenames) are packed into description until the API has structured fields.
  const projectContext = [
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
      ? clamp(formatPhoneNumber(form.phone), FieldLimits.phoneDisplay)
      : undefined,
    city: clamp(city, FieldLimits.cityInput),
    province: provinceCode
      ? clamp(provinceLabel(provinceCode), FieldLimits.province)
      : undefined,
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

export type ParsedCommissionDescription = {
  environment?: string
  mounting?: string
  referenceImages?: string
  /** Customer project vision (body after structured preamble). */
  vision: string
}

const DESCRIPTION_KEYS = [
  'Environment',
  'Mounting',
  'Reference images selected',
] as const

/**
 * Unpack the structured preamble written by mapCommissionFormToApi.
 * Older seed rows with a plain description return the full text as vision.
 * Legacy Primary contact lines are ignored if still present.
 */
export function parseCommissionDescription(
  description: string
): ParsedCommissionDescription {
  const raw = description?.trim() ?? ''
  if (!raw) return { vision: '' }

  const lines = raw.split(/\r?\n/)
  const meta: Partial<Record<(typeof DESCRIPTION_KEYS)[number], string>> = {}
  let bodyStart = 0
  let sawPreamble = false

  // Walk line by line until the blank line that separates metadata from the customer vision.
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) {
      if (sawPreamble) {
        bodyStart = i + 1
        break
      }
      continue
    }

    if (line.startsWith('Primary contact:')) {
      sawPreamble = true
      bodyStart = i + 1
      continue
    }

    let matched = false
    for (const key of DESCRIPTION_KEYS) {
      const prefix = `${key}:`
      if (line.startsWith(prefix)) {
        meta[key] = line.slice(prefix.length).trim()
        matched = true
        sawPreamble = true
        bodyStart = i + 1
        break
      }
    }

    if (!matched) {
      if (!sawPreamble) {
        return { vision: raw }
      }
      bodyStart = i
      break
    }
  }

  const vision = lines.slice(bodyStart).join('\n').trim() || raw

  return {
    environment: meta.Environment,
    mounting: meta.Mounting,
    referenceImages: meta['Reference images selected'],
    vision,
  }
}
