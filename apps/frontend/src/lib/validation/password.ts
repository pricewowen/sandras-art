import { FieldLimits } from '@/lib/validation/fieldLimits'

// Composition rules for new passwords shown as a checklist in sign-up.
/** New passwords: 8-72 chars, uppercase, digit, and symbol. */
const HAS_UPPER = /[A-Z]/
const HAS_DIGIT = /\d/
// Any non-alphanumeric counts as a symbol for the checklist.
const HAS_SYMBOL = /[^A-Za-z0-9]/

/**
 * Strip leading and trailing spaces from a password on submit only.
 * Call sites must not trim while the user is typing. Spaces inside the value stay.
 */
export function trimPassword(value: string): string {
  return value.trim()
}

// Each row drives one checklist item in the password requirements UI.
// Length uses FieldLimits.passwordMin so the checklist stays tied to NIST bounds.
export const passwordRequirements = [
  {
    id: 'length',
    label: `At least ${FieldLimits.passwordMin} characters`,
    test: (value: string) => value.length >= FieldLimits.passwordMin,
  },
  {
    id: 'upper',
    label: 'At least one capital letter',
    test: (value: string) => HAS_UPPER.test(value),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (value: string) => HAS_DIGIT.test(value),
  },
  {
    id: 'symbol',
    label: 'At least one symbol',
    test: (value: string) => HAS_SYMBOL.test(value),
  },
] as const

// All checklist rules must pass and length must stay within bcrypt bounds.
/** True when a new password may be submitted to auth-service. */
export function passwordMeetsRequirements(value: string): boolean {
  // bcrypt truncates above passwordMax, so reject over-long values client-side.
  if (value.length > FieldLimits.passwordMax) return false
  return passwordRequirements.every((requirement) => requirement.test(value))
}

// Only returns prose for over-max length. Weak passwords use the checklist.
/**
 * Prose error for new-password fields.
 * Empty / weak passwords rely on the PasswordRequirements checklist. No
 * "Password is required" or composition sentence under the field.
 */
export function validateNewPassword(value: string): string | undefined {
  // Over-max is the only prose error. Composition lives in the checklist UI.
  // Cap mirrors auth-service @Size(max = 72) and FieldLimits.passwordMax.
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  return undefined
}
