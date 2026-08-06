// Commission wizard validation gate before mapCommissionFormToApi and commission-service create.
// Step validators run on Next. Full validateCommissionForm runs on final submit.
import { formatPriceWhole } from '@/lib/format'
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { validateEmail } from '@/lib/validation/email'
import { isCompletePhoneNumber } from '@/lib/format'
import { maxTimelineDateInputValue, todayDateInputValue } from '@/lib/format'
import { validatePersonName } from '@/lib/validation/name'
import { validateIsoDate } from '@/lib/validation/date'
import {
  dimUnitOptions,
  shapeOptions,
  validateDimPart,
  isValidDimUnit,
} from '@/lib/validation/dimensions'
import {
  IMAGE_ACCEPT,
  imageSizeHint,
  validateImageFiles,
} from '@/lib/validation/imageUpload'
import {
  emptyFulfillmentForm,
  type FulfillmentFormData,
  validateFulfillmentForm,
} from '@/lib/validation/fulfillment'

// Full wizard state including contact, project specs, and creative brief fields.
// Extends fulfillment so pickup and drop-off share the same address rules as checkout.
export interface CommissionFormData extends FulfillmentFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  pieceType: string
  // Free text when pieceType is other. Mapped only in that case.
  pieceTypeOther: string
  environment: string
  shape: string
  width: string
  height: string
  diameter: string
  dimUnit: string
  mounting: string
  timeline: string
  // Only required when timeline is specific-date.
  timelineDate: string
  budgetMin: string
  budgetMax: string
  inspiration: string
  constraints: string
  description: string
  /** Client-only. Required before submit, and not sent to the API. */
  acceptedTerms: boolean
}

// Field key to message map for step and full-form validation.
export type CommissionFormErrors = Partial<Record<keyof CommissionFormData, string>>

// Wizard step ids used by progress UI and getStepIndexForField.
type CommissionStepId = 'contact' | 'project' | 'brief' | 'review'

// One wizard step with title, helper copy, and the fields validated on Next.
interface CommissionStep {
  id: CommissionStepId
  title: string
  description: string
  fields: (keyof CommissionFormData)[]
}

// Select options for the piece type field on step two.
// Values become commission pieceType slugs sent to commission-service.
export const pieceTypeOptions: { value: string; label: string }[] = [
  { value: 'wall-art', label: 'Wall Art' },
  { value: 'table', label: 'Table or tabletop' },
  { value: 'installation', label: 'Custom Installation' },
  { value: 'other', label: 'Other' },
]

// Indoor / outdoor / unsure options for the environment field.
export const environmentOptions: { value: string; label: string }[] = [
  { value: 'indoor', label: 'Indoor' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'unsure', label: 'Not sure yet' },
]

// Re-export dimension helpers so the commission form imports from one place.
export { shapeOptions, dimUnitOptions }

// Mounting preference options for freestanding versus wall-mounted pieces.
export const mountingOptions: { value: string; label: string }[] = [
  { value: 'wall-mounted', label: 'Wall mounted' },
  { value: 'freestanding', label: 'Freestanding' },
  { value: 'unsure', label: "I'm not sure yet" },
]

// Timeline options, including a specific-date choice that unlocks timelineDate.
export const timelineOptions: { value: string; label: string }[] = [
  { value: 'flexible', label: 'Flexible' },
  { value: 'about-2-weeks', label: 'About 2 weeks' },
  { value: 'about-1-month', label: 'About 1 month' },
  { value: 'specific-date', label: 'Needed by a specific date' },
]

/** Dual-thumb budget slider bounds (CAD, whole dollars). */
// Floor and ceiling bound both thumbs before the range is stored as strings.
export const COMMISSION_BUDGET_FLOOR = 200
export const COMMISSION_BUDGET_CEILING = 15000
// Step keeps slider values on whole hundreds for cleaner review copy.
export const COMMISSION_BUDGET_STEP = 100
// Default range shown when the wizard opens on the project step.
export const COMMISSION_BUDGET_DEFAULT_MIN = 800
export const COMMISSION_BUDGET_DEFAULT_MAX = 2000

/** Format a min/max pair for the slider label and review summary. */
export function formatCommissionBudgetRange(min: number, max: number): string {
  return `${formatPriceWhole(min)} - ${formatPriceWhole(max)}`
}

// Parse a budget input string to a number or undefined when empty or invalid.
// Used by the dual-thumb checks before mapCommissionFormToApi builds budget fields.
export function parseCommissionBudgetAmount(value: string): number | undefined {
  const trimmed = value.trim()
  if (!trimmed) return undefined
  const amount = Number(trimmed)
  if (!Number.isFinite(amount)) return undefined
  return amount
}

// maxLength map mirrors DB and API limits via FieldLimits.
/** Field max lengths mirror DB / API (`FieldLimits`). */
export const commissionFieldMaxLength = {
  firstName: FieldLimits.name,
  lastName: FieldLimits.name,
  email: FieldLimits.email,
  // Display mask length, not raw digit storage.
  phone: FieldLimits.phoneDisplay,
  pieceTypeOther: FieldLimits.pieceTypeOther,
  width: FieldLimits.dimPart,
  height: FieldLimits.dimPart,
  diameter: FieldLimits.dimPart,
  inspiration: FieldLimits.textLong,
  constraints: FieldLimits.textLong,
  description: FieldLimits.textLong,
  /** Commission reference photos only (shop/portfolio artwork still uses FieldLimits.attachments). */
  attachments: 3,
} as const

// Same accept and size hint as artwork so pixel rules stay in one place.
export const commissionAttachmentAccept = IMAGE_ACCEPT
export const commissionImageSizeHint = imageSizeHint()

// Delegate to shared image rules. Commission allows zero existing images on create.
// Cap is 3 reference photos, tighter than FieldLimits.attachments used by artwork CMS.
export async function validateCommissionAttachments(files: File[]): Promise<string | undefined> {
  return validateImageFiles(files, 0, { maxFiles: commissionFieldMaxLength.attachments })
}

// Four-step wizard: contact, project, brief, then read-only review before submit.
export const commissionSteps: CommissionStep[] = [
  {
    id: 'contact',
    title: 'Contact',
    description: 'How to reach you, and how you will receive the finished piece.',
    fields: [
      'firstName',
      'lastName',
      'email',
      'phone',
      'fulfillmentMethod',
      'addressLine1',
      'addressLine2',
      'fulfillmentNotes',
    ],
  },
  {
    id: 'project',
    title: 'Project',
    description: 'Piece type, size, and timeline.',
    fields: [
      'pieceType',
      'pieceTypeOther',
      'environment',
      'shape',
      'width',
      'height',
      'diameter',
      'dimUnit',
      'mounting',
      'timeline',
      'timelineDate',
      'budgetMin',
      'budgetMax',
    ],
  },
  {
    id: 'brief',
    title: 'Creative brief',
    description: 'References, materials, and overall feel.',
    // acceptedTerms is client-only and never mapped into the API body.
    fields: ['inspiration', 'constraints', 'description', 'acceptedTerms'],
  },
  {
    id: 'review',
    title: 'Review',
    description: 'Check everything below, then submit your request.',
    // No editable fields. Validation already ran on earlier steps.
    fields: [],
  },
]

// Shared message for the brief-step terms checkbox.
const TERMS_REQUIRED_MESSAGE =
  'Please agree to the Terms of Use and Privacy Policy.'

// Per-field rules. Fulfillment fields defer to validateFulfillmentForm on the contact step.
function validateCommissionField(
  field: keyof CommissionFormData,
  value: string | boolean,
  data?: CommissionFormData,
): string | undefined {
  // Terms gate is boolean. Everything else validates as trimmed text.
  if (field === 'acceptedTerms') {
    return value === true ? undefined : TERMS_REQUIRED_MESSAGE
  }

  const text = typeof value === 'string' ? value : ''
  switch (field) {
    case 'firstName':
      // Same PersonNames rules as auth-service sign-up.
      return validatePersonName(text, 'First name')
    case 'lastName':
      return validatePersonName(text, 'Last name')
    case 'email':
      return validateEmail(text)
    case 'phone':
      // Phone is optional but must be a full ten digits when provided.
      if (!text.trim()) return undefined
      if (!isCompletePhoneNumber(text)) {
        return 'Enter a 10-digit phone number.'
      }
      return undefined
    case 'fulfillmentMethod':
    case 'addressLine1':
    case 'addressLine2':
    case 'fulfillmentNotes':
      // Handled in bulk by validateFulfillmentForm on the contact step.
      return undefined
    case 'pieceType':
      if (!text.trim()) return 'Type of piece is required.'
      return undefined
    case 'pieceTypeOther':
      // Free-text other is required only when the select value is other.
      if (data?.pieceType === 'other' && !text.trim()) {
        return 'Describe the type of piece.'
      }
      if (text.trim().length > FieldLimits.pieceTypeOther) {
        return `Keep this under ${FieldLimits.pieceTypeOther} characters.`
      }
      return undefined
    case 'environment':
      if (!text.trim()) return 'Environment is required.'
      return undefined
    case 'shape':
      // Shape decides which dimension parts validateDimPart requires below.
      if (!text.trim()) return 'Shape is required.'
      return undefined
    case 'width':
      return validateDimPart(
        text,
        'width',
        data?.shape === 'rectangle',
        data?.dimUnit,
      )
    case 'height':
      return validateDimPart(
        text,
        'height',
        data?.shape === 'rectangle',
        data?.dimUnit,
      )
    case 'diameter':
      return validateDimPart(
        text,
        'diameter',
        data?.shape === 'circle',
        data?.dimUnit,
      )
    case 'dimUnit':
      // Reject empty or unknown units before the mapper builds dimensions.
      if (!isValidDimUnit(text)) return 'Select a unit.'
      return undefined
    case 'mounting':
      // Table/tabletop pieces are freestanding; mounting select is hidden for that type.
      if (data?.pieceType === 'table') return undefined
      if (!text.trim()) return 'Mounting preference is required.'
      return undefined
    case 'timeline':
      if (!text.trim()) return 'Timeline is required.'
      return undefined
    case 'timelineDate':
      // Needed-by date only applies when the customer picked specific-date.
      if (data?.timeline === 'specific-date') {
        const dateErr = validateIsoDate(text, 'Needed-by date')
        if (dateErr) return dateErr
        // Past calendar days are not useful for studio scheduling.
        if (text < todayDateInputValue()) return 'Choose a future date.'
        // Match HTML max (~today + 5 years) so typed/bypass values cannot slip through.
        if (text > maxTimelineDateInputValue(5)) {
          return 'Choose a date within the next 5 years.'
        }
      }
      return undefined
    case 'budgetMin':
    case 'budgetMax': {
      // Both thumbs must land inside slider bounds with min <= max.
      // Same message on either key so the UI can highlight the range control.
      if (!data) return 'Budget range is required.'
      const min = parseCommissionBudgetAmount(data.budgetMin)
      const max = parseCommissionBudgetAmount(data.budgetMax)
      if (min === undefined || max === undefined) {
        return 'Budget range is required.'
      }
      if (
        min < COMMISSION_BUDGET_FLOOR ||
        max > COMMISSION_BUDGET_CEILING ||
        min > max
      ) {
        return 'Choose a valid budget range.'
      }
      return undefined
    }
    case 'inspiration':
    case 'constraints':
      // Optional long text still capped to VARCHAR(2000) via FieldLimits.textLong.
      if (text.trim().length > FieldLimits.textLong) {
        return `Keep this under ${FieldLimits.textLong} characters.`
      }
      return undefined
    case 'description':
      // Required brief with a minimum length so empty stubs do not hit the API.
      if (!text.trim()) return 'Project description is required.'
      if (text.trim().length < FieldLimits.descriptionMin) {
        return `Please provide at least ${FieldLimits.descriptionMin} characters.`
      }
      if (text.trim().length > FieldLimits.textLong) {
        return `Description must be ${FieldLimits.textLong} characters or fewer.`
      }
      return undefined
    default:
      return undefined
  }
}

// Validate only the fields belonging to one wizard step before advancing.
// Passing this gate unlocks the next step. It does not call the API yet.
export function validateCommissionStep(
  stepIndex: number,
  data: CommissionFormData,
): CommissionFormErrors {
  const errors: CommissionFormErrors = {}
  const step = commissionSteps[stepIndex]
  // Unknown step index returns an empty map so callers stay safe.
  if (!step) return errors

  for (const field of step.fields) {
    const fieldError = validateCommissionField(field, data[field], data)
    if (fieldError) errors[field] = fieldError
  }

  // Contact step also runs fulfillment address and method rules.
  if (step.id === 'contact') {
    Object.assign(errors, validateFulfillmentForm(data))
  }

  return errors
}

// Full-form validation used on final submit before mapCommissionFormToApi.
export function validateCommissionForm(data: CommissionFormData): CommissionFormErrors {
  const errors: CommissionFormErrors = {}

  // Walk every step so a user who jumped steps still cannot submit bad data.
  for (const step of commissionSteps) {
    for (const field of step.fields) {
      const fieldError = validateCommissionField(field, data[field], data)
      if (fieldError) errors[field] = fieldError
    }
  }

  // Fulfillment rules run again so drop-off address cannot slip past on submit.
  Object.assign(errors, validateFulfillmentForm(data))

  return errors
}

// True when the error map still has at least one field message.
export function hasErrors(errors: CommissionFormErrors): boolean {
  return Object.keys(errors).length > 0
}

// Map a field key back to its wizard step for scroll-to-error behavior.
export function getStepIndexForField(field: keyof CommissionFormData): number {
  return commissionSteps.findIndex((step) => step.fields.includes(field))
}

// Look up the display label for a stored select value on the review screen.
export function optionLabel(
  options: { value: string; label: string }[],
  value: string,
) {
  // Unknown values pass through so legacy rows still render something readable.
  return options.find((option) => option.value === value)?.label ?? value
}

// Re-export blank fulfillment defaults for commission form initial state.
export { emptyFulfillmentForm }
