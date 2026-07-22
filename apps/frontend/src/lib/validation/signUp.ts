import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { validatePersonName, normalizePersonName } from '@/lib/validation/name'
import { validatePasswordLength } from '@/lib/validation/password'

export interface SignUpFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  acceptedTerms: boolean
}

export type SignUpFormErrors = Partial<Record<keyof SignUpFormData, string>>

/** NIST length tip — single soft requirement for the checklist UI. */
export const passwordRequirements = [
  {
    id: 'length',
    label: `At least ${FieldLimits.passwordMin} characters (max ${FieldLimits.passwordMax}).`,
    test: (value: string) =>
      value.length >= FieldLimits.passwordMin && value.length <= FieldLimits.passwordMax,
  },
] as const

export function passwordMeetsRequirements(value: string): boolean {
  return passwordRequirements.every((requirement) => requirement.test(value))
}

export const signUpFieldMaxLength = {
  firstName: FieldLimits.name,
  lastName: FieldLimits.name,
  email: FieldLimits.email,
  password: FieldLimits.passwordMax,
} as const

function validateSignUpField(
  field: keyof SignUpFormData,
  value: string | boolean,
): string | undefined {
  if (field === 'firstName') {
    return validatePersonName(typeof value === 'string' ? value : '', 'First name')
  }

  if (field === 'lastName') {
    return validatePersonName(typeof value === 'string' ? value : '', 'Last name')
  }

  if (field === 'email') {
    if (typeof value !== 'string' || !value.trim()) return 'Email is required.'
    if (value.trim().length > FieldLimits.email) {
      return `Email must be ${FieldLimits.email} characters or fewer.`
    }
    if (!isValidEmail(value)) return 'Enter a valid email address.'
    return undefined
  }

  if (field === 'password') {
    return validatePasswordLength(typeof value === 'string' ? value : '')
  }

  if (field === 'acceptedTerms') {
    if (value !== true) return 'Please agree to the Terms of Use and Privacy Policy.'
    return undefined
  }

  return undefined
}

export function validateSignUpForm(data: SignUpFormData): SignUpFormErrors {
  const errors: SignUpFormErrors = {}

  ;(['firstName', 'lastName', 'email', 'password', 'acceptedTerms'] as const).forEach(
    (field) => {
      const error = validateSignUpField(field, data[field])
      if (error) errors[field] = error
    },
  )

  return errors
}

function hasSignUpErrors(errors: SignUpFormErrors): boolean {
  return Object.keys(errors).length > 0
}

export function isSignUpFormValid(data: SignUpFormData): boolean {
  return !hasSignUpErrors(validateSignUpForm(data))
}

export { normalizePersonName }
