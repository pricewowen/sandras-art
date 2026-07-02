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

export type CommissionStepId = 'contact' | 'project' | 'brief'

export interface CommissionStep {
  id: CommissionStepId
  title: string
  description: string
  fields: (keyof CommissionFormData)[]
}

export const commissionSteps: CommissionStep[] = [
  {
    id: 'contact',
    title: 'Contact',
    description: 'How Sandra can reach you about your project.',
    fields: ['firstName', 'lastName', 'email', 'phone', 'city'],
  },
  {
    id: 'project',
    title: 'Project',
    description: 'Size, type, and timing for your commission.',
    fields: ['pieceType', 'dimensions', 'timeline', 'budgetRange'],
  },
  {
    id: 'brief',
    title: 'Creative brief',
    description: 'Share your vision, style, and project goals.',
    fields: ['stylePreferences', 'colorPreferences', 'description'],
  },
]

export const commissionFieldLabels: Record<keyof CommissionFormData, string> = {
  firstName: 'First name',
  lastName: 'Last name',
  email: 'Email',
  phone: 'Phone',
  city: 'City / location',
  pieceType: 'Type of piece',
  dimensions: 'Dimensions',
  stylePreferences: 'Style preferences',
  colorPreferences: 'Color preferences',
  timeline: 'Timeline',
  budgetRange: 'Budget range',
  description: 'Project description',
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCommissionField(
  field: keyof CommissionFormData,
  value: string,
): string | undefined {
  switch (field) {
    case 'firstName':
      if (!value.trim()) return 'First name is required.'
      return undefined
    case 'lastName':
      if (!value.trim()) return 'Last name is required.'
      return undefined
    case 'email':
      if (!value.trim()) return 'Email is required.'
      if (!emailPattern.test(value.trim())) return 'Enter a valid email address.'
      return undefined
    case 'phone':
      if (!value.trim()) return 'Phone is required.'
      return undefined
    case 'city':
      if (!value.trim()) return 'City / location is required.'
      return undefined
    case 'pieceType':
      if (!value.trim()) return 'Type of piece is required.'
      return undefined
    case 'dimensions':
      if (!value.trim()) return 'Dimensions are required.'
      return undefined
    case 'timeline':
      if (!value.trim()) return 'Timeline is required.'
      return undefined
    case 'description':
      if (!value.trim()) return 'Project description is required.'
      if (value.trim().length < 20) return 'Please provide at least 20 characters.'
      return undefined
    default:
      return undefined
  }
}

export function validateCommissionStep(
  stepIndex: number,
  data: CommissionFormData,
): CommissionFormErrors {
  const errors: CommissionFormErrors = {}
  const step = commissionSteps[stepIndex]
  if (!step) return errors

  for (const field of step.fields) {
    const fieldError = validateCommissionField(field, data[field])
    if (fieldError) errors[field] = fieldError
  }

  return errors
}

export function validateCommissionForm(data: CommissionFormData): CommissionFormErrors {
  const errors: CommissionFormErrors = {}

  for (const step of commissionSteps) {
    for (const field of step.fields) {
      const fieldError = validateCommissionField(field, data[field])
      if (fieldError) errors[field] = fieldError
    }
  }

  return errors
}

export function hasErrors(errors: CommissionFormErrors): boolean {
  return Object.keys(errors).length > 0
}

export function getStepIndexForField(field: keyof CommissionFormData): number {
  return commissionSteps.findIndex((step) => step.fields.includes(field))
}
