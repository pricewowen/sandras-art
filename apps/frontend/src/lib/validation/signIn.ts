import { FieldLimits } from '@/lib/validation/fieldLimits'

export interface SignInFormData {
  email: string
  password: string
}

export type SignInFormErrors = Partial<Record<keyof SignInFormData, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateSignInField(
  field: keyof SignInFormData,
  value: string,
): string | undefined {
  if (field === 'email') {
    if (!value.trim()) return 'Email is required.'
    if (value.trim().length > FieldLimits.email) {
      return `Email must be ${FieldLimits.email} characters or fewer.`
    }
    if (!emailPattern.test(value.trim())) return 'Enter a valid email address.'
    return undefined
  }

  if (!value) return 'Password is required.'
  if (value.length < FieldLimits.passwordMin) {
    return `Password must be at least ${FieldLimits.passwordMin} characters.`
  }
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  return undefined
}

export function validateSignInForm(data: SignInFormData): SignInFormErrors {
  // Builds the field error map the form uses to block login submit.
  const errors: SignInFormErrors = {}

  const emailError = validateSignInField('email', data.email)
  if (emailError) errors.email = emailError

  const passwordError = validateSignInField('password', data.password)
  if (passwordError) errors.password = passwordError

  return errors
}

export function hasSignInErrors(errors: SignInFormErrors): boolean {
  return Object.keys(errors).length > 0
}

export const signInFieldMaxLength = {
  email: FieldLimits.email,
  password: FieldLimits.passwordMax,
} as const
