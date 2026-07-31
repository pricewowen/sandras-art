// Read-only commission review cards before Submit request.
// Parent CommissionForm owns form state and final submit.
import {
  AdminMetaList,
  AdminResourceCard,
  type AdminMetaItem,
} from '@/components/admin/AdminResourceDetail'
import { formatPhoneNumber, hasPhoneNumber } from '@/lib/format'
import { formatDimensionsDisplay } from '@/lib/validation/dimensions'
import {
  environmentOptions,
  formatCommissionBudgetRange,
  mountingOptions,
  parseCommissionBudgetAmount,
  pieceTypeOptions,
  timelineOptions,
  type CommissionFormData,
} from '@/lib/validation/commission'
import {
  fulfillmentMethodLabel,
  studioPickupAddress,
} from '@/lib/validation/fulfillment'

type CommissionReviewStepProps = {
  form: CommissionFormData
  // Local File[] chosen on the brief step (uploaded after create).
  attachments: File[]
}

function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

function optionLabel(
  options: { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? displayOrDash(value)
}

export default function CommissionReviewStep({
  form,
  attachments,
}: CommissionReviewStepProps) {
  const pieceTypeLabel =
    form.pieceType === 'other'
      ? displayOrDash(form.pieceTypeOther) || 'Other'
      : optionLabel(pieceTypeOptions, form.pieceType)

  const size =
    formatDimensionsDisplay(
      form.shape,
      form.width,
      form.height,
      form.diameter,
      form.dimUnit,
    ) || '—'

  const budgetMin = parseCommissionBudgetAmount(form.budgetMin)
  const budgetMax = parseCommissionBudgetAmount(form.budgetMax)
  const budget =
    budgetMin != null && budgetMax != null
      ? formatCommissionBudgetRange(budgetMin, budgetMax)
      : '—'

  const timelineLabel =
    form.timeline === 'specific-date'
      ? displayOrDash(form.timelineDate)
      : optionLabel(timelineOptions, form.timeline)

  const contactItems: AdminMetaItem[] = [
    { label: 'First name', value: displayOrDash(form.firstName) },
    { label: 'Last name', value: displayOrDash(form.lastName) },
    { label: 'Email', value: displayOrDash(form.email) },
    {
      label: 'Phone',
      value: hasPhoneNumber(form.phone) ? formatPhoneNumber(form.phone) : '—',
    },
    {
      label: 'Fulfillment',
      value: fulfillmentMethodLabel(form.fulfillmentMethod) || '—',
    },
    ...(form.fulfillmentMethod === 'pickup'
      ? [{ label: 'Pickup address', value: studioPickupAddress() }]
      : []),
    ...(form.fulfillmentMethod === 'dropoff'
      ? [
          { label: 'Address line 1', value: displayOrDash(form.addressLine1) },
          { label: 'Address line 2', value: displayOrDash(form.addressLine2) },
        ]
      : []),
    { label: 'Notes', value: displayOrDash(form.fulfillmentNotes) },
  ]

  const projectItems: AdminMetaItem[] = [
    { label: 'Piece type', value: pieceTypeLabel },
    { label: 'Environment', value: optionLabel(environmentOptions, form.environment) },
    { label: 'Size', value: size },
    { label: 'Mounting', value: optionLabel(mountingOptions, form.mounting) },
    { label: 'Timeline', value: timelineLabel },
    { label: 'Budget', value: budget },
  ]

  const attachmentNames =
    attachments.length > 0
      ? attachments.map((file) => file.name).join(', ')
      : '—'

  const briefItems: AdminMetaItem[] = [
    { label: 'Inspiration', value: displayOrDash(form.inspiration) },
    { label: 'Materials and colours', value: displayOrDash(form.constraints) },
    { label: 'Project vision', value: displayOrDash(form.description), pre: true },
    { label: 'Reference photos', value: attachmentNames },
    {
      label: 'Terms',
      value: form.acceptedTerms ? 'Agreed' : 'Not agreed',
    },
  ]

  return (
    <div className="artwork-form-editor artwork-form-editor--stacked">
      <AdminResourceCard
        subheading="Review"
        title="Your request"
        description="Check everything below, then submit your request."
      >
        <AdminMetaList items={contactItems} />
      </AdminResourceCard>

      <AdminResourceCard title="Project">
        <AdminMetaList items={projectItems} />
      </AdminResourceCard>

      <AdminResourceCard title="Creative brief">
        <AdminMetaList items={briefItems} />
      </AdminResourceCard>
    </div>
  )
}
