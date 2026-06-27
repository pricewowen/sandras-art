export interface SignInFormData {
  email: string
  password: string
}

export type SignInFormErrors = Partial<Record<keyof SignInFormData, string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateSignInField(
  field: keyof SignInFormData,
  value: string,
): string | undefined {
  if (field === 'email') {
    if (!value.trim()) return 'Email is required.'
    if (!emailPattern.test(value.trim())) return 'Enter a valid email address.'
    return undefined
  }

  if (!value) return 'Password is required.'
  if (value.length < 8) return 'Password must be at least 8 characters.'
  return undefined
}

export function validateSignInForm(data: SignInFormData): SignInFormErrors {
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

export const signInFieldLabels: Record<keyof SignInFormData, string> = {
  email: 'Email',
  password: 'Password',
}
