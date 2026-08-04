// Read-only review step before the commission form posts to commission-service.
// Parent owns validation and multipart submit. This step only renders the brief snapshot.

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

// Props mirror the three review cards rendered below: contact, project, and creative brief.
type CommissionReviewStepProps = {
  form: CommissionFormData
  // Local File[] chosen on the brief step (uploaded after create).
  attachments: File[]
}

// Em dash placeholder for any blank field so review rows never look broken or missing.
function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}

// Looks up the friendly label for a stored option value, falling back to the raw value if the option list ever changes.
function optionLabel(
  options: { value: string; label: string }[],
  value: string,
): string {
  return options.find((option) => option.value === value)?.label ?? displayOrDash(value)
}

// Final step before CommissionForm submits the multipart request. Reads straight from form state, no separate fetch.
export default function CommissionReviewStep({
  form,
  attachments,
}: CommissionReviewStepProps) {
  // Other piece type shows the free-text override the customer typed, everything else looks up its label.
  const pieceTypeLabel =
    form.pieceType === 'other'
      ? displayOrDash(form.pieceTypeOther) || 'Other'
      : optionLabel(pieceTypeOptions, form.pieceType)

  // Reuses the same dimension formatter as the Project step so the summary matches what was typed there.
  const size =
    formatDimensionsDisplay(
      form.shape,
      form.width,
      form.height,
      form.diameter,
      form.dimUnit,
    ) || '—'

  // Budget only renders as a range once both ends parse to a number, otherwise it falls back to the placeholder dash.
  const budgetMin = parseCommissionBudgetAmount(form.budgetMin)
  const budgetMax = parseCommissionBudgetAmount(form.budgetMax)
  const budget =
    budgetMin != null && budgetMax != null
      ? formatCommissionBudgetRange(budgetMin, budgetMax)
      : '—'

  // Specific date timeline shows the chosen date, other options look up their label.
  const timelineLabel =
    form.timeline === 'specific-date'
      ? displayOrDash(form.timelineDate)
      : optionLabel(timelineOptions, form.timeline)

  // Straight copy of the Brief step contact and fulfillment values, no re-validation happens on this screen.
  const contactItems: AdminMetaItem[] = [
    { label: 'First name', value: displayOrDash(form.firstName) },
    { label: 'Last name', value: displayOrDash(form.lastName) },
    { label: 'Email', value: displayOrDash(form.email) },
    {
      label: 'Phone',
      value: hasPhoneNumber(form.phone) ? formatPhoneNumber(form.phone) : '—',
    },
    ...(form.fulfillmentMethod === 'dropoff'
      ? [
          { label: 'Address line 1', value: displayOrDash(form.addressLine1) },
          { label: 'Address line 2', value: displayOrDash(form.addressLine2) },
        ]
      : []),
    {
      label: 'Fulfillment',
      value: fulfillmentMethodLabel(form.fulfillmentMethod) || '—',
    },
    { label: 'Notes', value: displayOrDash(form.fulfillmentNotes) },
    ...(form.fulfillmentMethod === 'pickup'
      ? [{ label: 'Pickup address', value: studioPickupAddress() }]
      : []),
  ]

  // Straight copy of the Project step values, formatted for display only.
  const projectItems: AdminMetaItem[] = [
    { label: 'Piece type', value: pieceTypeLabel },
    { label: 'Environment', value: optionLabel(environmentOptions, form.environment) },
    { label: 'Size', value: size },
    { label: 'Mounting', value: optionLabel(mountingOptions, form.mounting) },
    { label: 'Timeline', value: timelineLabel },
    { label: 'Budget', value: budget },
  ]

  // Files are only in memory as File objects here, they upload as part of the same multipart submit that creates the commission.
  const attachmentNames =
    attachments.length > 0
      ? attachments.map((file) => file.name).join(', ')
      : '—'

  // Straight copy of the Creative brief step, plus the terms checkbox state and attachment file names.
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
