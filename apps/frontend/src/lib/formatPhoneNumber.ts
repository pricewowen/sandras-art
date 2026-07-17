/**
 * North American phone helpers. Storage/display mask `(403) 555-1122`.
 */

const PHONE_DIGIT_COUNT = 10

function phoneDigits(value: string) {
  return value.replace(/\D/g, '').slice(0, PHONE_DIGIT_COUNT)
}

/** Formats digits as (XXX) XXX-XXXX. */
export function formatPhoneNumber(value: string) {
  // Raw keystrokes → up to 10 digits → progressive (XXX) XXX-XXXX mask for the input.
  const digits = phoneDigits(value)
  if (digits.length === 0) return ''
  if (digits.length < 4) return `(${digits}`
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function hasPhoneNumber(phone: string) {
  return phoneDigits(phone).length > 0
}

export function isCompletePhoneNumber(phone: string) {
  return phoneDigits(phone).length === PHONE_DIGIT_COUNT
}
