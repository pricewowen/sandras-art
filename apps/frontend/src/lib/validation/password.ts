import { FieldLimits } from '@/lib/validation/fieldLimits'

// Composition rules for new passwords shown as a checklist in sign-up.
/** New passwords: 8–72 chars, uppercase, digit, and symbol. */
const HAS_UPPER = /[A-Z]/
const HAS_DIGIT = /\d/
const HAS_SYMBOL = /[^A-Za-z0-9]/

// Each row drives one checklist item in the password requirements UI.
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
export function passwordMeetsRequirements(value: string): boolean {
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
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  return undefined
}

// Gate submit until every composition rule passes.
/** True when a new password may be submitted. */
export function isValidNewPassword(value: string): boolean {
  return passwordMeetsRequirements(value)
}

// Legacy alias kept for call sites still importing the old name.
/** @deprecated Prefer validateNewPassword. Kept for call sites during transition. */
export function validatePasswordLength(value: string): string | undefined {
  return validateNewPassword(value)
}
