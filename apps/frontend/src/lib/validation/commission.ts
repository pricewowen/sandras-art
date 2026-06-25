export interface CommissionFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  pieceType: string
  dimensions: string
  stylePreferences: string
  colorPreferences: string
  timeline: string
  budgetRange: string
  description: string
}

export type CommissionFormErrors = Partial<Record<keyof CommissionFormData, string>>

export function validateCommissionForm(data: CommissionFormData): CommissionFormErrors {
  const errors: CommissionFormErrors = {}

  if (!data.firstName.trim()) errors.firstName = 'First name is required.'
  if (!data.lastName.trim()) errors.lastName = 'Last name is required.'

  if (!data.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!data.phone.trim()) {
    errors.phone = 'Phone is required.'
  }

  if (!data.city.trim()) errors.city = 'City / location is required.'
  if (!data.pieceType.trim()) errors.pieceType = 'Type of piece is required.'
  if (!data.dimensions.trim()) errors.dimensions = 'Dimensions are required.'
  if (!data.timeline.trim()) errors.timeline = 'Timeline is required.'

  if (!data.description.trim()) {
    errors.description = 'Project description is required.'
  } else if (data.description.trim().length < 20) {
    errors.description = 'Please provide at least 20 characters.'
  }

  return errors
}

export function hasErrors(errors: CommissionFormErrors): boolean {
  return Object.keys(errors).length > 0
}
