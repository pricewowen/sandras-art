import { FieldLimits } from '@/lib/validation/fieldLimits'

/** New passwords: 8–72 chars, at least one digit, at least one symbol. */
const HAS_DIGIT = /\d/
const HAS_SYMBOL = /[^A-Za-z0-9]/

export const passwordRequirements = [
  {
    id: 'length',
    label: `At least ${FieldLimits.passwordMin} characters`,
    test: (value: string) => value.length >= FieldLimits.passwordMin,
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

export function passwordMeetsRequirements(value: string): boolean {
  if (value.length > FieldLimits.passwordMax) return false
  return passwordRequirements.every((requirement) => requirement.test(value))
}

export function validateNewPassword(value: string): string | undefined {
  if (!value) return 'Password is required.'
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  if (!passwordMeetsRequirements(value)) {
    return `Password must be at least ${FieldLimits.passwordMin} characters and include a number and a symbol.`
  }
  return undefined
}

/** @deprecated Prefer validateNewPassword — kept for call sites during transition. */
export function validatePasswordLength(value: string): string | undefined {
  return validateNewPassword(value)
}
