import { FieldLimits } from '@/lib/validation/fieldLimits'

/** NIST SP 800-63B style: length only (8–72). No composition rules. */
export function isValidPasswordLength(value: string): boolean {
  const len = value.length
  return len >= FieldLimits.passwordMin && len <= FieldLimits.passwordMax
}

export function validatePasswordLength(value: string): string | undefined {
  if (!value) return 'Password is required.'
  if (value.length < FieldLimits.passwordMin) {
    return `Password must be at least ${FieldLimits.passwordMin} characters.`
  }
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  return undefined
}

/** Soft tip list for UI (not hard requirements beyond length). */
export const passwordLengthTip = `Use ${FieldLimits.passwordMin}–${FieldLimits.passwordMax} characters.`
