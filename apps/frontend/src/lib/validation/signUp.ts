export interface SignUpFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  acceptedTerms: boolean
}

export type SignUpFormErrors = Partial<Record<keyof SignUpFormData, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const passwordRequirements = [
  {
    id: 'length',
    label: 'At least 8 characters.',
    test: (value: string) => value.length >= 8,
  },
  {
    id: 'upper',
    label: 'At least 1 uppercase letter.',
    test: (value: string) => /[A-Z]/.test(value),
  },
  {
    id: 'lower',
    label: 'At least 1 lowercase letter.',
    test: (value: string) => /[a-z]/.test(value),
  },
  {
    id: 'number',
    label: 'At least 1 number.',
    test: (value: string) => /\d/.test(value),
  },
] as const

export function passwordMeetsRequirements(value: string): boolean {
  return passwordRequirements.every((requirement) => requirement.test(value))
}

function validateSignUpField(
  field: keyof SignUpFormData,
  value: string | boolean,
): string | undefined {
  if (field === 'firstName') {
    if (typeof value !== 'string' || !value.trim()) return 'First name is required.'
    return undefined
  }

  if (field === 'lastName') {
    if (typeof value !== 'string' || !value.trim()) return 'Last name is required.'
    return undefined
  }

  if (field === 'email') {
    if (typeof value !== 'string' || !value.trim()) return 'Email is required.'
    if (!emailPattern.test(value.trim())) return 'Enter a valid email address.'
    return undefined
  }

  if (field === 'password') {
    // Checklist plus red field state handle password rules. No text error.
    return undefined
  }

  if (field === 'acceptedTerms') {
    if (value !== true) return 'Please agree to the Terms of Use and Privacy Policy.'
    return undefined
  }

  return undefined
}

export function validateSignUpForm(data: SignUpFormData): SignUpFormErrors {
  const errors: SignUpFormErrors = {}

  ;(['firstName', 'lastName', 'email', 'acceptedTerms'] as const).forEach((field) => {
    const error = validateSignUpField(field, data[field])
    if (error) errors[field] = error
  })

  return errors
}

function hasSignUpErrors(errors: SignUpFormErrors): boolean {
  return Object.keys(errors).length > 0
}

export function isSignUpFormValid(data: SignUpFormData): boolean {
  // Field errors plus the password checklist must both pass before submit.
  if (hasSignUpErrors(validateSignUpForm(data))) return false
  return passwordMeetsRequirements(data.password)
}
