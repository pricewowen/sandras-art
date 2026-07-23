// UI commission form maps to API CommissionRequest and back again for admin display.
import type { CommissionRequest } from '@/types'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import {
  COMMISSION_BUDGET_CEILING,
  COMMISSION_BUDGET_FLOOR,
  environmentOptions,
  formatCommissionBudgetRange,
  mountingOptions,
  optionLabel,
  parseCommissionBudgetAmount,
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
import { normalizeFulfillmentForApi } from '@/lib/validation/fulfillment'

// Keep outbound strings within backend FieldLimits caps.
function clamp(value: string, max: number) {
  return value.length <= max ? value : value.slice(0, max)
}

// Turn timeline pick or calendar date into one API timeline string.
function formatCommissionTimeline(form: CommissionFormData): string {
  if (form.timeline === 'specific-date' && form.timelineDate) {
    // Noon local avoids off-by-one when formatting the date label.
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

// Min and max budget inputs become one human-readable range for the API.
function formatBudgetRangeForApi(form: CommissionFormData): string {
  const min = parseCommissionBudgetAmount(form.budgetMin) ?? COMMISSION_BUDGET_FLOOR
  const max = parseCommissionBudgetAmount(form.budgetMax) ?? COMMISSION_BUDGET_CEILING
  return clamp(formatCommissionBudgetRange(min, max), FieldLimits.budgetRange)
}

// Main submit mapper. Form state plus selected files become a CommissionRequest.
export function mapCommissionFormToApi(
  form: CommissionFormData,
  attachments: File[] = [],
): CommissionRequest {
  const phoneProvided = hasPhoneNumber(form.phone)
  const shape = form.shape.trim()
  const width = form.width.trim() || undefined
  const height = form.height.trim() || undefined
  const diameter = form.diameter.trim() || undefined
  const dimUnit = form.dimUnit.trim() || 'in'
  const dimensions =
    formatDimensionsDisplay(shape, width, height, diameter, dimUnit) ?? undefined
  // Pickup vs ship address fields normalized for the API payload.
  const fulfillment = normalizeFulfillmentForApi(form)

  // Environment, mounting, and file names live in description preamble lines.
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

  // Only send shape-specific dimension fields the backend expects.
  return {
    firstName: clamp(normalizePersonName(form.firstName), FieldLimits.name),
    lastName: clamp(normalizePersonName(form.lastName), FieldLimits.name),
    email: clamp(form.email.trim(), FieldLimits.email),
    phone: phoneProvided
      ? clamp(formatPhoneNumber(form.phone), FieldLimits.phoneDisplay)
      : undefined,
    fulfillmentMethod: fulfillment.fulfillmentMethod,
    addressLine1: fulfillment.addressLine1,
    addressLine2: fulfillment.addressLine2,
    fulfillmentNotes: fulfillment.fulfillmentNotes,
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
    budgetRange: formatBudgetRangeForApi(form),
    description,
  }
}

export type ParsedCommissionDescription = {
  environment?: string
  mounting?: string
  referenceImages?: string
  vision: string
}

// Keys we wrote into description lines during mapCommissionFormToApi.
const DESCRIPTION_KEYS = [
  'Environment',
  'Mounting',
  'Reference images selected',
] as const

// Unpack the structured preamble written by mapCommissionFormToApi.
export function parseCommissionDescription(
  description: string,
): ParsedCommissionDescription {
  const raw = description?.trim() ?? ''
  if (!raw) return { vision: '' }

  const lines = raw.split(/\r?\n/)
  const meta: Partial<Record<(typeof DESCRIPTION_KEYS)[number], string>> = {}
  // Index where free-text vision starts after labeled preamble rows.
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

    // Legacy rows may include a contact line before environment fields.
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

    // First non-key line ends the preamble when we already saw labeled rows.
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
