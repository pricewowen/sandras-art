import type { CommissionRequest } from '@/types'
import type { CommissionFormData } from '@/lib/validation/commission'

export function mapCommissionFormToApi(form: CommissionFormData): CommissionRequest {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    city: form.city.trim(),
    pieceType: form.pieceType,
    dimensions: form.dimensions.trim(),
    stylePreferences: form.stylePreferences.trim() || undefined,
    colorPreferences: form.colorPreferences.trim() || undefined,
    timeline: form.timeline,
    budgetRange: form.budgetRange.trim() || undefined,
    description: form.description.trim(),
  }
}
