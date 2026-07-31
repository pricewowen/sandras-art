import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'

// Sign-in validation gate before the auth-service login request.
// Shape of the sign-in form controlled by the auth modal and sign-in page.
export interface SignInFormData {
  email: string
  password: string
}

// Partial map of field keys to error strings shown under inputs.
export type SignInFormErrors = Partial<Record<keyof SignInFormData, string>>

// Validate one field at a time for blur handlers and final submit.
function validateSignInField(
  field: keyof SignInFormData,
  value: string,
): string | undefined {
  if (field === 'email') {
    // Required, length-capped, then shape-checked against the shared email helper.
    // Length mirrors FieldLimits.email used by auth-service.
    if (!value.trim()) return 'Email is required.'
    if (value.trim().length > FieldLimits.email) {
      return `Email must be ${FieldLimits.email} characters or fewer.`
    }
    if (!isValidEmail(value)) return 'Enter a valid email address.'
    return undefined
  }

  // Login accepts any existing password (min-length/composition rules only apply on sign-up).
  // The API only enforces @Size(max = 72) on login, so we mirror that here instead of
  // rejecting older/shorter passwords that predate the current composition rules.
  if (!value) return 'Password is required.'
  if (value.length > FieldLimits.passwordMax) {
    return `Password must be ${FieldLimits.passwordMax} characters or fewer.`
  }
  return undefined
}

// Builds the field error map the form uses to block login submit.
// Empty errors map is the gate that allows the auth-service login request.
export function validateSignInForm(data: SignInFormData): SignInFormErrors {
  const errors: SignInFormErrors = {}

  const emailError = validateSignInField('email', data.email)
  if (emailError) errors.email = emailError

  const passwordError = validateSignInField('password', data.password)
  if (passwordError) errors.password = passwordError

  return errors
}

// Quick helper for disabling submit while any error remains.
export function hasSignInErrors(errors: SignInFormErrors): boolean {
  return Object.keys(errors).length > 0
}

// maxLength values wired to inputs so typing stops at API limits.
export const signInFieldMaxLength = {
  email: FieldLimits.email,
  password: FieldLimits.passwordMax,
} as const
