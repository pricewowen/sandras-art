import { FieldLimits } from '@/lib/validation/fieldLimits'
import { contactInfo } from '@/lib/data/contact'

// Shared pickup / drop-off validation for commission and checkout before API normalize.
// How the finished piece reaches the customer within Calgary.
export type FulfillmentMethod = 'pickup' | 'dropoff'

// Shared address and notes fields embedded in commission and checkout flows.
export type FulfillmentFormData = {
  fulfillmentMethod: FulfillmentMethod | ''
  addressLine1: string
  addressLine2: string
  fulfillmentNotes: string
}

// Field key to message map for fulfillment-only validation.
export type FulfillmentFormErrors = Partial<Record<keyof FulfillmentFormData, string>>

// Radio options for pickup versus drop-off in Calgary.
export const fulfillmentMethodOptions: { value: FulfillmentMethod; label: string }[] = [
  { value: 'pickup', label: 'Pickup in Calgary' },
  { value: 'dropoff', label: 'Drop-off in Calgary' },
]

// maxLength map wired to address and notes inputs.
// Caps mirror FieldLimits and commission or order API address columns.
export const fulfillmentFieldMaxLength = {
  addressLine1: FieldLimits.addressLine,
  addressLine2: FieldLimits.addressLine,
  fulfillmentNotes: FieldLimits.fulfillmentNotes,
} as const

// Blank starting values for a new commission or checkout form.
export const emptyFulfillmentForm: FulfillmentFormData = {
  fulfillmentMethod: '',
  addressLine1: '',
  addressLine2: '',
  fulfillmentNotes: '',
}

// Type guard for values read from uncontrolled selects or API strings.
function isFulfillmentMethod(value: string): value is FulfillmentMethod {
  return value === 'pickup' || value === 'dropoff'
}

// Validate method choice and conditional address fields for drop-off.
// Call before normalizeFulfillmentForApi so invalid addresses never reach commission-service.
export function validateFulfillmentForm(data: FulfillmentFormData): FulfillmentFormErrors {
  const errors: FulfillmentFormErrors = {}

  // Method is always required. Unknown strings fail the same as empty.
  if (!data.fulfillmentMethod.trim()) {
    errors.fulfillmentMethod = 'Choose pickup or drop-off.'
  } else if (!isFulfillmentMethod(data.fulfillmentMethod)) {
    errors.fulfillmentMethod = 'Choose pickup or drop-off.'
  }

  // Address lines are required only when the customer chooses drop-off.
  if (data.fulfillmentMethod === 'dropoff') {
    if (!data.addressLine1.trim()) {
      errors.addressLine1 = 'Enter an address for drop-off.'
    } else if (data.addressLine1.trim().length > FieldLimits.addressLine) {
      errors.addressLine1 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
    }
    // Line 2 is optional but still capped when present.
    if (data.addressLine2.trim().length > FieldLimits.addressLine) {
      errors.addressLine2 = `Address must be ${FieldLimits.addressLine} characters or fewer.`
    }
  }

  // Notes apply to both pickup and drop-off. Cap matches FieldLimits.fulfillmentNotes.
  if (data.fulfillmentNotes.trim().length > FieldLimits.fulfillmentNotes) {
    errors.fulfillmentNotes = `Notes must be ${FieldLimits.fulfillmentNotes} characters or fewer.`
  }

  return errors
}

// True when the fulfillment error map still has at least one message.
export function hasFulfillmentErrors(errors: FulfillmentFormErrors): boolean {
  return Object.keys(errors).length > 0
}

// Fill hidden address fields from the saved profile before validate or API submit.
/**
 * When drop-off uses a saved account address (fields hidden), ensure line 1/2
 * from the profile are present before validate / API normalize.
 */
export function withProfileAddressForDropoff(
  data: FulfillmentFormData,
  profile?: { addressLine1?: string; addressLine2?: string } | null,
): FulfillmentFormData {
  // Pickup and missing profiles leave the form untouched.
  if (data.fulfillmentMethod !== 'dropoff' || !profile) {
    return data
  }
  return {
    ...data,
    // Prefer typed form values, then fall back to the saved profile lines.
    addressLine1: data.addressLine1.trim() || profile.addressLine1?.trim() || '',
    addressLine2: data.addressLine2.trim() || profile.addressLine2?.trim() || '',
  }
}

// Strip address lines on pickup so the API never stores stale drop-off data.
/** API payload: clear address lines when pickup. */
export function normalizeFulfillmentForApi(data: FulfillmentFormData): {
  fulfillmentMethod: FulfillmentMethod
  addressLine1?: string
  addressLine2?: string
  fulfillmentNotes?: string
} {
  // Callers must validate method before normalize. Guard for safety.
  if (!isFulfillmentMethod(data.fulfillmentMethod)) {
    throw new Error('Fulfillment method is required')
  }

  const notes = data.fulfillmentNotes.trim()
  if (data.fulfillmentMethod === 'pickup') {
    // Pickup payloads omit address lines entirely.
    return {
      fulfillmentMethod: 'pickup',
      fulfillmentNotes: notes || undefined,
    }
  }

  const line1 = data.addressLine1.trim()
  const line2 = data.addressLine2.trim()
  return {
    fulfillmentMethod: 'dropoff',
    // Empty lines become undefined so the API omits blank fields.
    addressLine1: line1 || undefined,
    addressLine2: line2 || undefined,
    fulfillmentNotes: notes || undefined,
  }
}

// Human label for read-only commission and order detail views.
export function fulfillmentMethodLabel(method: string | null | undefined): string {
  if (method === 'pickup') return 'Pickup in Calgary'
  if (method === 'dropoff') return 'Drop-off in Calgary'
  // Unknown values pass through trimmed for legacy rows.
  return method?.trim() || ''
}

// Studio street address for Calgary pickup (forms, review, and detail cards).
export function studioPickupAddress(): string {
  return contactInfo.location.trim()
}

// Select hint when pickup is chosen. Empty/drop-off keep the Calgary-only line.
export function fulfillmentMethodHint(method: FulfillmentMethod | ''): string {
  if (method === 'pickup') {
    return `Pickup at ${studioPickupAddress()}.`
  }
  return 'Calgary only. No shipping.'
}
