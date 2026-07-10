export interface CommissionFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  province: string
  pieceType: string
  pieceTypeOther: string
  environment: string
  shape: string
  width: string
  height: string
  diameter: string
  dimUnit: string
  mounting: string
  timeline: string
  timelineDate: string
  budgetRange: string
  inspiration: string
  constraints: string
  description: string
}

export type CommissionFormErrors = Partial<Record<keyof CommissionFormData, string>>

type CommissionStepId = 'contact' | 'project' | 'brief'

interface CommissionStep {
  id: CommissionStepId
  title: string
  description: string
  fields: (keyof CommissionFormData)[]
}

export const canadianProvinceOptions: { value: string; label: string }[] = [
  { value: 'AB', label: 'Alberta' },
  { value: 'BC', label: 'British Columbia' },
  { value: 'MB', label: 'Manitoba' },
  { value: 'NB', label: 'New Brunswick' },
  { value: 'NL', label: 'Newfoundland and Labrador' },
  { value: 'NS', label: 'Nova Scotia' },
  { value: 'NT', label: 'Northwest Territories' },
  { value: 'NU', label: 'Nunavut' },
  { value: 'ON', label: 'Ontario' },
  { value: 'PE', label: 'Prince Edward Island' },
  { value: 'QC', label: 'Quebec' },
  { value: 'SK', label: 'Saskatchewan' },
  { value: 'YT', label: 'Yukon' },
]

export const pieceTypeOptions: { value: string; label: string }[] = [
  { value: 'wall-art', label: 'Wall art panel' },
  { value: 'table', label: 'Table / tabletop' },
  { value: 'installation', label: 'Custom installation' },
  { value: 'other', label: 'Other' },
]

export const environmentOptions: { value: string; label: string }[] = [
  { value: 'indoor', label: 'Indoor' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'unsure', label: 'Not sure yet' },
]

export const shapeOptions: { value: string; label: string }[] = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'circle', label: 'Circular' },
]

export const dimUnitOptions: { value: string; label: string }[] = [
  { value: 'in', label: 'in.' },
  { value: 'cm', label: 'cm' },
]

export const mountingOptions: { value: string; label: string }[] = [
  { value: 'wall-mounted', label: 'Wall mounted' },
  { value: 'freestanding', label: 'Freestanding' },
  { value: 'unsure', label: "I'm not sure yet" },
]

export const timelineOptions: { value: string; label: string }[] = [
  { value: 'flexible', label: 'Flexible' },
  { value: 'about-2-weeks', label: 'About 2 weeks' },
  { value: 'about-1-month', label: 'About 1 month' },
  { value: 'specific-date', label: 'Needed by a specific date' },
]

export const budgetOptions: { value: string; label: string }[] = [
  { value: '', label: 'Select a range (optional)' },
  { value: 'under-300', label: 'Under $300' },
  { value: '300-600', label: '$300 to $600' },
  { value: '600-1000', label: '$600 to $1,000' },
  { value: '1000-plus', label: '$1,000+' },
  { value: 'unsure', label: 'Not sure yet' },
]

/** Field max lengths for the commission form UI. */
export const commissionFieldMaxLength = {
  firstName: 25,
  lastName: 25,
  email: 50,
  phone: 14,
  city: 25,
  pieceTypeOther: 100,
  width: 6,
  height: 6,
  diameter: 6,
  inspiration: 2000,
  constraints: 2000,
  description: 2000,
  attachments: 5,
} as const

export const commissionAttachmentAccept = '.png,.jpg,.jpeg,image/png,image/jpeg'

const COMMISSION_ATTACHMENT_MAX_BYTES = 10 * 1024 * 1024

const ATTACHMENT_MIME_TYPES = new Set(['image/png', 'image/jpeg'])
const ATTACHMENT_EXTENSION = /\.(png|jpe?g)$/i

function isAllowedCommissionAttachment(file: File) {
  const typeOk = !file.type || ATTACHMENT_MIME_TYPES.has(file.type)
  const nameOk = ATTACHMENT_EXTENSION.test(file.name)
  return typeOk && nameOk
}

export function validateCommissionAttachments(files: File[]): string | undefined {
  if (files.length > commissionFieldMaxLength.attachments) {
    return `You can upload up to ${commissionFieldMaxLength.attachments} images.`
  }

  for (const file of files) {
    if (!isAllowedCommissionAttachment(file)) {
      return 'Attachments must be PNG or JPEG images.'
    }
    if (file.size > COMMISSION_ATTACHMENT_MAX_BYTES) {
      return 'Each image must be 10 MB or smaller.'
    }
  }

  return undefined
}

const PHONE_DIGIT_COUNT = 10

function phoneDigits(value: string) {
  return value.replace(/\D/g, '').slice(0, PHONE_DIGIT_COUNT)
}

/** Formats digits as (XXX) XXX-XXXX while typing. */
export function formatPhoneNumber(value: string) {
  const digits = phoneDigits(value)
  if (digits.length === 0) return ''
  if (digits.length < 4) return `(${digits}`
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

export function todayDateInputValue() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function hasPhoneNumber(phone: string) {
  return phoneDigits(phone).length > 0
}

export const commissionSteps: CommissionStep[] = [
  {
    id: 'contact',
    title: 'Contact',
    description: 'How Sandra can reach you about your project.',
    fields: ['firstName', 'lastName', 'email', 'phone', 'city', 'province'],
  },
  {
    id: 'project',
    title: 'Project',
    description: 'What you need made and when you need it.',
    fields: [
      'pieceType',
      'pieceTypeOther',
      'environment',
      'shape',
      'width',
      'height',
      'diameter',
      'dimUnit',
      'mounting',
      'timeline',
      'timelineDate',
      'budgetRange',
    ],
  },
  {
    id: 'brief',
    title: 'Creative brief',
    description: 'References, must-haves, and the feeling you want the piece to have.',
    fields: ['inspiration', 'constraints', 'description'],
  },
]

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isPositiveNumber(value: string) {
  const n = Number(value)
  return Number.isFinite(n) && n > 0
}

function validateCommissionField(
  field: keyof CommissionFormData,
  value: string,
  data?: CommissionFormData,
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
      if (!value.trim()) return undefined
      if (phoneDigits(value).length < PHONE_DIGIT_COUNT) {
        return 'Enter a 10-digit phone number.'
      }
      return undefined
    case 'city':
      if (!value.trim()) return 'City is required.'
      return undefined
    case 'province':
      if (!value.trim()) return 'Province is required.'
      return undefined
    case 'pieceType':
      if (!value.trim()) return 'Type of piece is required.'
      return undefined
    case 'pieceTypeOther':
      if (data?.pieceType === 'other' && !value.trim()) {
        return 'Describe the type of piece.'
      }
      return undefined
    case 'environment':
      if (!value.trim()) return 'Environment is required.'
      return undefined
    case 'shape':
      if (!value.trim()) return 'Shape is required.'
      return undefined
    case 'width':
      if (data?.shape === 'rectangle' && !isPositiveNumber(value)) {
        return 'Enter a width.'
      }
      return undefined
    case 'height':
      if (data?.shape === 'rectangle' && !isPositiveNumber(value)) {
        return 'Enter a height.'
      }
      return undefined
    case 'diameter':
      if (data?.shape === 'circle' && !isPositiveNumber(value)) {
        return 'Enter a diameter.'
      }
      return undefined
    case 'mounting':
      if (!value.trim()) return 'Mounting preference is required.'
      return undefined
    case 'timeline':
      if (!value.trim()) return 'Timeline is required.'
      return undefined
    case 'timelineDate':
      if (data?.timeline === 'specific-date') {
        if (!value.trim()) return 'Choose a needed-by date.'
        if (value < todayDateInputValue()) return 'Choose a future date.'
      }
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
    const fieldError = validateCommissionField(field, data[field], data)
    if (fieldError) errors[field] = fieldError
  }

  return errors
}

export function validateCommissionForm(data: CommissionFormData): CommissionFormErrors {
  const errors: CommissionFormErrors = {}

  for (const step of commissionSteps) {
    for (const field of step.fields) {
      const fieldError = validateCommissionField(field, data[field], data)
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

export function optionLabel(
  options: { value: string; label: string }[],
  value: string,
) {
  return options.find((option) => option.value === value)?.label ?? value
}
