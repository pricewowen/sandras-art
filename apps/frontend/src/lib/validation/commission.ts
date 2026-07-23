import { FieldLimits } from '@/lib/validation/fieldLimits'
import { isValidEmail } from '@/lib/validation/email'
import { isCompletePhoneNumber } from '@/lib/formatPhoneNumber'
import { todayDateInputValue } from '@/lib/formatCreatedDate'
import { validatePersonName } from '@/lib/validation/name'
import { validateProvinceCode } from '@/lib/validation/province'
import { validateIsoDate } from '@/lib/validation/date'
import {
  dimUnitOptions,
  shapeOptions,
  validateDimPart,
  isValidDimUnit,
} from '@/lib/validation/dimensions'
import {
  IMAGE_ACCEPT,
  imageSizeHint,
  validateImageFiles,
} from '@/lib/validation/imageUpload'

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
  { value: 'wall-art', label: 'Wall Art' },
  { value: 'table', label: 'Table or tabletop' },
  { value: 'installation', label: 'Custom Installation' },
  { value: 'other', label: 'Other' },
]

export const environmentOptions: { value: string; label: string }[] = [
  { value: 'indoor', label: 'Indoor' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'unsure', label: 'Not sure yet' },
]

export { shapeOptions, dimUnitOptions }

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

/** Field max lengths mirror DB / API (`FieldLimits`). */
export const commissionFieldMaxLength = {
  firstName: FieldLimits.name,
  lastName: FieldLimits.name,
  email: FieldLimits.email,
  phone: FieldLimits.phoneDisplay,
  city: FieldLimits.city,
  pieceTypeOther: FieldLimits.pieceTypeOther,
  width: FieldLimits.dimPart,
  height: FieldLimits.dimPart,
  diameter: FieldLimits.dimPart,
  inspiration: FieldLimits.textLong,
  constraints: FieldLimits.textLong,
  description: FieldLimits.textLong,
  attachments: FieldLimits.attachments,
} as const

export const commissionAttachmentAccept = IMAGE_ACCEPT
export const commissionImageSizeHint = imageSizeHint()

export async function validateCommissionAttachments(files: File[]): Promise<string | undefined> {
  return validateImageFiles(files, 0)
}

export const commissionSteps: CommissionStep[] = [
  {
    id: 'contact',
    title: 'Contact',
    description: 'Name, email, and how to reach you.',
    fields: ['firstName', 'lastName', 'email', 'phone', 'city', 'province'],
  },
  {
    id: 'project',
    title: 'Project',
    description: 'Piece type, size, and timeline.',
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
    description: 'References, must-haves, and overall feel.',
    fields: ['inspiration', 'constraints', 'description'],
  },
]

function validateCommissionField(
  field: keyof CommissionFormData,
  value: string,
  data?: CommissionFormData,
): string | undefined {
  switch (field) {
    case 'firstName':
      return validatePersonName(value, 'First name')
    case 'lastName':
      return validatePersonName(value, 'Last name')
    case 'email':
      if (!value.trim()) return 'Email is required.'
      if (value.trim().length > FieldLimits.email) {
        return `Email must be ${FieldLimits.email} characters or fewer.`
      }
      if (!isValidEmail(value)) return 'Enter a valid email address.'
      return undefined
    case 'phone':
      if (!value.trim()) return undefined
      if (!isCompletePhoneNumber(value)) {
        return 'Enter a 10-digit phone number.'
      }
      return undefined
    case 'city':
      if (!value.trim()) return 'City is required.'
      if (value.trim().length > FieldLimits.city) {
        return `City must be ${FieldLimits.city} characters or fewer.`
      }
      return undefined
    case 'province':
      return validateProvinceCode(value)
    case 'pieceType':
      if (!value.trim()) return 'Type of piece is required.'
      return undefined
    case 'pieceTypeOther':
      if (data?.pieceType === 'other' && !value.trim()) {
        return 'Describe the type of piece.'
      }
      if (value.trim().length > FieldLimits.pieceTypeOther) {
        return `Keep this under ${FieldLimits.pieceTypeOther} characters.`
      }
      return undefined
    case 'environment':
      if (!value.trim()) return 'Environment is required.'
      return undefined
    case 'shape':
      if (!value.trim()) return 'Shape is required.'
      return undefined
    case 'width':
      return validateDimPart(value, 'width', data?.shape === 'rectangle')
    case 'height':
      return validateDimPart(value, 'height', data?.shape === 'rectangle')
    case 'diameter':
      return validateDimPart(value, 'diameter', data?.shape === 'circle')
    case 'dimUnit':
      if (!isValidDimUnit(value)) return 'Select a unit.'
      return undefined
    case 'mounting':
      if (!value.trim()) return 'Mounting preference is required.'
      return undefined
    case 'timeline':
      if (!value.trim()) return 'Timeline is required.'
      return undefined
    case 'timelineDate':
      if (data?.timeline === 'specific-date') {
        const dateErr = validateIsoDate(value, 'Needed-by date')
        if (dateErr) return dateErr
        if (value < todayDateInputValue()) return 'Choose a future date.'
      }
      return undefined
    case 'inspiration':
    case 'constraints':
      if (value.trim().length > FieldLimits.textLong) {
        return `Keep this under ${FieldLimits.textLong} characters.`
      }
      return undefined
    case 'description':
      if (!value.trim()) return 'Project description is required.'
      if (value.trim().length < FieldLimits.descriptionMin) {
        return `Please provide at least ${FieldLimits.descriptionMin} characters.`
      }
      if (value.trim().length > FieldLimits.textLong) {
        return `Description must be ${FieldLimits.textLong} characters or fewer.`
      }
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
