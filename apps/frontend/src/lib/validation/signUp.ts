// Sign-up validation gate before the auth-service register request.
// All fields collected on the public sign-up form.
// validateSignUpForm collects the first error per key. isSignUpFormValid also requires the password checklist.
import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { validatePersonName } from '@/lib/validation/name'
import {
  passwordMeetsRequirements,
  validateNewPassword,
} from '@/lib/validation/password'

export interface SignUpFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  // Client-only checkbox. Required for submit, not sent in the register body.
  acceptedTerms: boolean
}

export type SignUpFormErrors = Partial<Record<keyof SignUpFormData, string>>

// Input max lengths aligned with auth-service column sizes.
export const signUpFieldMaxLength = {
  firstName: FieldLimits.name,
  lastName: FieldLimits.name,
  email: FieldLimits.email,
  password: FieldLimits.passwordMax,
} as const

// Single-field validator shared by blur handlers and full-form submit.
function validateSignUpField(
  field: keyof SignUpFormData,
  value: string | boolean,
): string | undefined {
  if (field === 'firstName') {
    // Same PersonNames rules as commission contact and common-security.
    return validatePersonName(typeof value === 'string' ? value : '', 'First name')
  }

  if (field === 'lastName') {
    return validatePersonName(typeof value === 'string' ? value : '', 'Last name')
  }

  if (field === 'email') {
    // Required, length-capped, then shape-checked against the shared email helper.
    if (typeof value !== 'string' || !value.trim()) return 'Email is required.'
    if (value.trim().length > FieldLimits.email) {
      return `Email must be ${FieldLimits.email} characters or fewer.`
    }
    if (!isValidEmail(value)) return 'Enter a valid email address.'
    return undefined
  }

  if (field === 'password') {
    // Empty or weak passwords rely on the checklist. No required prose here.
    // Over-max still returns a field message via validateNewPassword.
    return validateNewPassword(typeof value === 'string' ? value : '')
  }

  if (field === 'acceptedTerms') {
    // Terms checkbox must be checked before the form can submit.
    if (value !== true) return 'Please agree to the Terms of Use and Privacy Policy.'
    return undefined
  }

  return undefined
}

// Run every field and collect the first error per key.
// isSignUpFormValid is the full gate before the auth-service register request.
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

// True when the sign-up error map still has at least one message.
function hasSignUpErrors(errors: SignUpFormErrors): boolean {
  return Object.keys(errors).length > 0
}

// Submit guard also requires full password composition, not just field errors.
// Checklist pass plus empty error map is what unlocks the register API call.
export function isSignUpFormValid(data: SignUpFormData): boolean {
  if (!passwordMeetsRequirements(data.password)) return false
  return !hasSignUpErrors(validateSignUpForm(data))
}
