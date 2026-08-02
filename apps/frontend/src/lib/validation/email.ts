import { FieldLimits } from '@/lib/validation/fieldLimits'

/** RFC 5321 practical mailbox max — aligned with FieldLimits.email / VARCHAR(254). */
export const EMAIL_MAX_LENGTH = FieldLimits.email
/** Local-part max (before @). */
export const EMAIL_LOCAL_MAX_LENGTH = 64
/** Local-part and each domain label (including TLD) minimum length. */
export const EMAIL_PART_MIN_LENGTH = 2

/**
 * Shared email normalize + shape check for all email fields.
 * Keep rules in sync with Java com.sandrasart.common.Emails (do not merge).
 */

/** Trim and lowercase for storage and uniqueness comparison. */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

/**
 * Structural rules: exactly one @; local >= 2; domain labels >= 2; TLD >= 2 letters;
 * no spaces or ..; local not start/end with .; labels not start/end with -; local <= 64; total <= 254.
 */
export function isValidEmail(value: string): boolean {
  const email = normalizeEmail(value)
  if (!email) return false
  if (email.length > EMAIL_MAX_LENGTH) return false
  if (/\s/.test(email)) return false
  if (email.includes('..')) return false

  const at = email.indexOf('@')
  if (at < 0) return false
  if (email.indexOf('@', at + 1) !== -1) return false

  const local = email.slice(0, at)
  const domain = email.slice(at + 1)
  if (local.length < EMAIL_PART_MIN_LENGTH || local.length > EMAIL_LOCAL_MAX_LENGTH) {
    return false
  }
  if (local.startsWith('.') || local.endsWith('.')) return false

  const labels = domain.split('.')
  if (labels.length < 2) return false
  for (const label of labels) {
    if (label.length < EMAIL_PART_MIN_LENGTH) return false
    if (label.startsWith('-') || label.endsWith('-')) return false
  }

  const tld = labels[labels.length - 1]
  if (!/^[a-z]{2,}$/.test(tld)) return false

  return true
}

/**
 * User-facing email field errors. Format failures share one generic line.
 * Callers may still check required / max length before calling, or use this alone.
 */
export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) return 'Email is required.'
  if (trimmed.length > EMAIL_MAX_LENGTH) {
    return `Email must be ${EMAIL_MAX_LENGTH} characters or fewer.`
  }
  if (!isValidEmail(trimmed)) return 'Enter a valid email address.'
  return undefined
}
