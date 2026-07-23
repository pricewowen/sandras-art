import type { AuthMeProfile, UpdateProfilePayload } from '@/lib/api'
import { formatPhoneNumber, hasPhoneNumber } from '@/lib/formatPhoneNumber'
import { normalizePersonName } from '@/lib/validation/name'

// AuthMeProfile API fields to checkout and account form UI values and PATCH payloads.

/** Which profile contact fields already had a value when the form loaded. */
export type ProfileContactPresence = {
  firstName: boolean
  lastName: boolean
  email: boolean
  phone: boolean
  addressLine1: boolean
  addressLine2: boolean
}

export type ProfileContactValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  addressLine1: string
  addressLine2: string
}

export function profileHasText(value: string | null | undefined): boolean {
  // Treat whitespace-only API strings as empty for presence checks.
  return Boolean(value?.trim())
}

export function buildProfileContactPresence(
  profile: AuthMeProfile,
): ProfileContactPresence {
  // Snapshot which fields were already saved on the account at load time.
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
    phone: profile.phone ? formatPhoneNumber(profile.phone) : '',
    addressLine1: profile.addressLine1?.trim() || '',
    addressLine2: profile.addressLine2?.trim() || '',
  }
}

/** Compact dot joined line for the signed-in summary. */
export function formatProfileContactSummary(values: ProfileContactValues): string {
  const name = [values.firstName.trim(), values.lastName.trim()]
    .filter(Boolean)
    .join(' ')
  const parts = [
    name,
    values.email.trim(),
    hasPhoneNumber(values.phone) ? formatPhoneNumber(values.phone) : '',
    [values.addressLine1.trim(), values.addressLine2.trim()].filter(Boolean).join(', '),
  ].filter(Boolean)

  // Join non-empty contact parts with a middle dot for compact account headers.
  return parts.join(' · ')
}

export function hasMissingContactInputs(presence: ProfileContactPresence): boolean {
  // Required checkout fields that were blank on the loaded profile.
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
    payload.firstName = normalizePersonName(values.firstName)
  }
  if (!presence.lastName && values.lastName.trim()) {
    payload.lastName = normalizePersonName(values.lastName)
  }
  if (!presence.phone && hasPhoneNumber(values.phone)) {
    payload.phone = formatPhoneNumber(values.phone)
  }
  if (!presence.addressLine1 && values.addressLine1.trim()) {
    payload.addressLine1 = values.addressLine1.trim()
  }
  if (!presence.addressLine2 && values.addressLine2.trim()) {
    payload.addressLine2 = values.addressLine2.trim()
  }

  return Object.keys(payload).length > 0 ? payload : null
}

// Shown near checkout when the account is missing contact fields.
export const PROFILE_SYNC_HINT =
  'Missing details you fill in below are saved to your account when you submit.'

// Shown when fulfillment reuses address already stored on the profile.
export const PROFILE_ADDRESS_IN_USE_HINT =
  'Using the address on your account.'
