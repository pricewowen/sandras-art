// AuthMeProfile API fields to checkout and account form UI values and PATCH payloads.
// Presence snapshot decides which blanks the checkout form may fill on submit.
// Email changes use a separate account flow, so this module never PATCHes email.

import type { AuthMeProfile, UpdateProfilePayload } from '@/lib/api'
import { formatPhoneNumber, hasPhoneNumber } from '@/lib/format'
import { normalizePersonName } from '@/lib/validation/name'

/** Which profile contact fields already had a value when the form loaded. */
export type ProfileContactPresence = {
  // True means the account already had this field, so checkout must not overwrite it.
  firstName: boolean
  lastName: boolean
  email: boolean
  phone: boolean
  addressLine1: boolean
  addressLine2: boolean
}

// Form-facing strings. Phone is display-masked before it lands in inputs.
export type ProfileContactValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  addressLine1: string
  addressLine2: string
}

function profileHasText(value: string | null | undefined): boolean {
  // Treat whitespace-only API strings as empty for presence checks.
  return Boolean(value?.trim())
}

export function buildProfileContactPresence(
  profile: AuthMeProfile,
): ProfileContactPresence {
  // Snapshot which fields were already saved on the account at load time.
  // Checkout later uses this so only true gaps become UpdateProfilePayload keys.
  return {
    firstName: profileHasText(profile.firstName),
    lastName: profileHasText(profile.lastName),
    email: profileHasText(profile.email),
    phone: profileHasText(profile.phone),
    addressLine1: profileHasText(profile.addressLine1),
    addressLine2: profileHasText(profile.addressLine2),
  }
}

export function profileValuesFromAuthMe(profile: AuthMeProfile): ProfileContactValues {
  // Map API profile into trimmed strings and display formatted phone for inputs.
  return {
    firstName: profile.firstName?.trim() || '',
    lastName: profile.lastName?.trim() || '',
    email: profile.email?.trim() || '',
    // Raw phone digits become the same display format used in validation.
    phone: profile.phone ? formatPhoneNumber(profile.phone) : '',
    addressLine1: profile.addressLine1?.trim() || '',
    addressLine2: profile.addressLine2?.trim() || '',
  }
}

export function hasMissingContactInputs(presence: ProfileContactPresence): boolean {
  // Required checkout contact fields that were blank on the loaded profile.
  // Address is optional for this gate, so it is not checked here.
  return (
    !presence.firstName ||
    !presence.lastName ||
    !presence.email ||
    !presence.phone
  )
}

/**
 * Build a PATCH payload with only fields that were blank on the profile
 * and now have a value on the form. Never overwrites existing profile data.
 */
export function buildMissingProfileUpdate(
  presence: ProfileContactPresence,
  values: ProfileContactValues,
): UpdateProfilePayload | null {
  const payload: UpdateProfilePayload = {}

  // Only fill gaps the user typed on this form session.
  if (!presence.firstName && values.firstName.trim()) {
    // Person-name normalizer strips odd spacing before auth-service stores it.
    payload.firstName = normalizePersonName(values.firstName)
  }
  if (!presence.lastName && values.lastName.trim()) {
    payload.lastName = normalizePersonName(values.lastName)
  }
  // Phone goes out display-formatted when the account had none at load.
  if (!presence.phone && hasPhoneNumber(values.phone)) {
    payload.phone = formatPhoneNumber(values.phone)
  }
  // Address lines are optional but still fill-once when the profile was blank.
  if (!presence.addressLine1 && values.addressLine1.trim()) {
    payload.addressLine1 = values.addressLine1.trim()
  }
  if (!presence.addressLine2 && values.addressLine2.trim()) {
    payload.addressLine2 = values.addressLine2.trim()
  }
  // Email is intentionally omitted. Account email changes go through a dedicated path.

  // Null means nothing to PATCH. Non-null goes to updateAuthMe then auth-service DB.
  return Object.keys(payload).length > 0 ? payload : null
}

// Shown near checkout when the account is missing contact fields.
export const PROFILE_SYNC_HINT =
  'Missing details you fill in below are saved to your account when you submit.'

// Shown when fulfillment reuses address already stored on the profile.
export const PROFILE_ADDRESS_IN_USE_HINT =
  'Using the address on your account.'
