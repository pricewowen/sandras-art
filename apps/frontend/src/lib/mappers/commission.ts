// UI commission form maps to API CommissionRequest and back again for admin display.
// Call mapCommissionFormToApi only after validateCommissionForm passes.
// Submit hop: form then mapper then API client then BFF then gateway then commission-service.
// Admin detail uses parseCommissionDescription to unpack the stored description preamble.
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
import { normalizeEmail } from '@/lib/validation/email'
import {
  formatPhoneNumber,
  hasPhoneNumber,
} from '@/lib/format'
import { normalizeFulfillmentForApi } from '@/lib/validation/fulfillment'

// Keep outbound strings within backend FieldLimits caps.
function clamp(value: string, max: number) {
  // Truncate rather than reject so the form submit still reaches the API.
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
    // Needed by {date} becomes the timeline column stored by commission-service.
    return clamp(`Needed by ${label}`, FieldLimits.timeline)
  }

  // Named option (ASAP, flexible, etc.) becomes its display label for the API.
  return clamp(optionLabel(timelineOptions, form.timeline), FieldLimits.timeline)
}

// Min and max budget inputs become one human-readable range for the API.
function formatBudgetRangeForApi(form: CommissionFormData): string {
  // Invalid or empty amounts fall back to the validation floor and ceiling.
  const min = parseCommissionBudgetAmount(form.budgetMin) ?? COMMISSION_BUDGET_FLOOR
  const max = parseCommissionBudgetAmount(form.budgetMax) ?? COMMISSION_BUDGET_CEILING
  return clamp(formatCommissionBudgetRange(min, max), FieldLimits.budgetRange)
}

/**
 * Main submit mapper after validateCommissionForm passes.
 * Form state plus selected files become a CommissionRequest for commission-service.
 */
export function mapCommissionFormToApi(
  form: CommissionFormData,
  attachments: File[] = [],
): CommissionRequest {
  // Blank phone stays out of the payload. Digits become a display formatted number.
  const phoneProvided = hasPhoneNumber(form.phone)
  const shape = form.shape.trim()
  const width = form.width.trim() || undefined
  const height = form.height.trim() || undefined
  const diameter = form.diameter.trim() || undefined
  // Default inches when the form unit select is empty.
  const dimUnit = form.dimUnit.trim() || 'in'
  // Structured size fields become one display string for the dimensions column.
  const dimensions =
    formatDimensionsDisplay(shape, width, height, diameter, dimUnit) ?? undefined
  // Pickup vs ship address fields normalized for the API payload.
  const fulfillment = normalizeFulfillmentForApi(form)

  // Environment, mounting, and file names live in description preamble lines.
  // Table/tabletop skips the mounting select; store a clear freestanding line for admin detail.
  const mountingLine =
    form.pieceType === 'table'
      ? 'Mounting: Tabletop (freestanding)'
      : `Mounting: ${optionLabel(mountingOptions, form.mounting)}`
  const projectContext = [
    `Environment: ${optionLabel(environmentOptions, form.environment)}`,
    mountingLine,
    attachments.length > 0
      ? `Reference images selected: ${attachments.map((file) => file.name).join(', ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n')

  // Preamble plus vision text becomes the description column after FieldLimits clamp.
  const description = clamp(
    `${projectContext}\n\n${form.description.trim()}`,
    FieldLimits.textLong,
  )

  // Only send shape-specific dimension fields the backend expects.
  return {
    firstName: clamp(normalizePersonName(form.firstName), FieldLimits.name),
    lastName: clamp(normalizePersonName(form.lastName), FieldLimits.name),
    email: clamp(normalizeEmail(form.email), FieldLimits.email),
    phone: phoneProvided
      ? clamp(formatPhoneNumber(form.phone), FieldLimits.phoneDisplay)
      : undefined,
    fulfillmentMethod: fulfillment.fulfillmentMethod,
    addressLine1: fulfillment.addressLine1,
    addressLine2: fulfillment.addressLine2,
    fulfillmentNotes: fulfillment.fulfillmentNotes,
    // Other piece type prepends the free-text label. Named options use their display label.
    pieceType:
      form.pieceType === 'other'
        ? clamp(`Other: ${form.pieceTypeOther.trim()}`, FieldLimits.pieceType)
        : clamp(optionLabel(pieceTypeOptions, form.pieceType), FieldLimits.pieceType),
    shape: shape || undefined,
    // Rectangle only sends width and height. Circle clears those keys.
    width: shape === 'rectangle' ? width : undefined,
    height: shape === 'rectangle' ? height : undefined,
    diameter: shape === 'circle' ? diameter : undefined,
    dimUnit,
    dimensions: dimensions ? clamp(dimensions, FieldLimits.dimensions) : undefined,
    // Inspiration input becomes stylePreferences on the commission request.
    stylePreferences: form.inspiration.trim()
      ? clamp(form.inspiration.trim(), FieldLimits.textLong)
      : undefined,
    // Constraints input becomes colorPreferences on the commission request.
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
  // Free-text vision body after the labeled preamble lines.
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
  // Empty description returns an empty vision so admin detail still renders.
  if (!raw) return { vision: '' }

  const lines = raw.split(/\r?\n/)
  const meta: Partial<Record<(typeof DESCRIPTION_KEYS)[number], string>> = {}
  // Index where free-text vision starts after labeled preamble rows.
  let bodyStart = 0
  let sawPreamble = false

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) {
      // First blank line after preamble marks the start of the vision body.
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
        // Store the value after the label for admin detail chips.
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
        // No labeled preamble means the whole string is the vision.
        return { vision: raw }
      }
      bodyStart = i
      break
    }
  }

  // Join remaining lines into vision. Fall back to raw if the body slice is empty.
  const vision = lines.slice(bodyStart).join('\n').trim() || raw

  return {
    environment: meta.Environment,
    mounting: meta.Mounting,
    referenceImages: meta['Reference images selected'],
    vision,
  }
}
