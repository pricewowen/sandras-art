/**
 * North American phone helpers. Storage/display mask `(403) 555-1122`.
 * Formatted strings go into checkout, profile PATCH, and commission POST bodies.
 */

// Ten digits is a complete NA number for validation gates.
const PHONE_DIGIT_COUNT = 10

// Strip non-digits and cap at ten digits for NA numbers.
function phoneDigits(value: string) {
  return value.replace(/\D/g, '').slice(0, PHONE_DIGIT_COUNT)
}

/** Formats digits as (XXX) XXX-XXXX. */
export function formatPhoneNumber(value: string) {
  const digits = phoneDigits(value)
  if (digits.length === 0) return ''
  // Progressive mask as the user types each digit group.
  if (digits.length < 4) return `(${digits}`
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

// True when at least one digit was entered.
export function hasPhoneNumber(phone: string) {
  return phoneDigits(phone).length > 0
}

// True when all ten digits are present for validation submit gates.
export function isCompletePhoneNumber(phone: string) {
  return phoneDigits(phone).length === PHONE_DIGIT_COUNT
}
