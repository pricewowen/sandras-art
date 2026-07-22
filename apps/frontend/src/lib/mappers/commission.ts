import type { CommissionRequest } from '@/types'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import {
  budgetOptions,
  environmentOptions,
  mountingOptions,
  optionLabel,
  pieceTypeOptions,
  timelineOptions,
  type CommissionFormData,
} from '@/lib/validation/commission'
import { formatDimensionsDisplay } from '@/lib/validation/dimensions'
import { normalizePersonName } from '@/lib/validation/name'
import {
  formatPhoneNumber,
  hasPhoneNumber,
} from '@/lib/formatPhoneNumber'

function clamp(value: string, max: number) {
  return value.length <= max ? value : value.slice(0, max)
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
  const provinceCode = form.province.trim().toUpperCase()
  const phoneProvided = hasPhoneNumber(form.phone)
  const shape = form.shape.trim()
  const width = form.width.trim() || undefined
  const height = form.height.trim() || undefined
  const diameter = form.diameter.trim() || undefined
  const dimUnit = form.dimUnit.trim() || 'in'
  const dimensions =
    formatDimensionsDisplay(shape, width, height, diameter, dimUnit) ?? undefined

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
    firstName: clamp(normalizePersonName(form.firstName), FieldLimits.name),
    lastName: clamp(normalizePersonName(form.lastName), FieldLimits.name),
    email: clamp(form.email.trim(), FieldLimits.email),
    phone: phoneProvided
      ? clamp(formatPhoneNumber(form.phone), FieldLimits.phoneDisplay)
      : undefined,
    city: clamp(city, FieldLimits.city),
    province: provinceCode || undefined,
    pieceType:
      form.pieceType === 'other'
        ? clamp(`Other: ${form.pieceTypeOther.trim()}`, FieldLimits.pieceType)
        : clamp(optionLabel(pieceTypeOptions, form.pieceType), FieldLimits.pieceType),
    shape: shape || undefined,
    width: shape === 'rectangle' ? width : undefined,
    height: shape === 'rectangle' ? height : undefined,
    diameter: shape === 'circle' ? diameter : undefined,
    dimUnit,
    dimensions: dimensions ? clamp(dimensions, FieldLimits.dimensions) : undefined,
    stylePreferences: form.inspiration.trim()
      ? clamp(form.inspiration.trim(), FieldLimits.textLong)
      : undefined,
    colorPreferences: form.constraints.trim()
      ? clamp(form.constraints.trim(), FieldLimits.textLong)
      : undefined,
    timeline: formatCommissionTimeline(form),
    budgetRange: form.budgetRange.trim()
      ? clamp(optionLabel(budgetOptions, form.budgetRange), FieldLimits.budgetRange)
      : undefined,
    description,
  }
}

export type ParsedCommissionDescription = {
  environment?: string
  mounting?: string
  referenceImages?: string
  vision: string
}

const DESCRIPTION_KEYS = [
  'Environment',
  'Mounting',
  'Reference images selected',
] as const

/**
 * Unpack the structured preamble written by mapCommissionFormToApi.
 */
export function parseCommissionDescription(
  description: string,
): ParsedCommissionDescription {
  const raw = description?.trim() ?? ''
  if (!raw) return { vision: '' }

  const lines = raw.split(/\r?\n/)
  const meta: Partial<Record<(typeof DESCRIPTION_KEYS)[number], string>> = {}
  let bodyStart = 0
  let sawPreamble = false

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
