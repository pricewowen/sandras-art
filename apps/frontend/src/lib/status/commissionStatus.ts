// Commission status labels and pip colors for admin and account desks.
// Status strings come from commission-service. Desk filters map them to these kinds.
import type { AdminStatusPipKind } from '@/components/admin/AdminStatusPip'

/** Backend statuses: New, Awaiting Payment, In Progress, Closed. */
export type CommissionStatusKind =
  | 'new'
  | 'awaiting-payment'
  | 'in-progress'
  | 'closed'

// Maps each normalized kind to a pip color on admin desk rows.
const PIP: Record<CommissionStatusKind, AdminStatusPipKind> = {
  // Needs reply uses the incomplete pip.
  new: 'incomplete',
  // Waiting on customer payment uses the partial pip.
  'awaiting-payment': 'partial',
  // Active studio work also uses the partial pip.
  'in-progress': 'partial',
  // Settled or declined requests use the cancelled pip.
  closed: 'cancelled',
}

// Backend status string to one UI kind used by labels and pip color.
export function commissionStatusKind(status?: string | null): CommissionStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  // Accept spaced, hyphen, and underscore variants from older rows.
  if (
    normalized === 'awaiting payment' ||
    normalized === 'awaiting-payment' ||
    normalized === 'awaiting_payment'
  ) {
    return 'awaiting-payment'
  }
  // Legacy Accepted treated as in-progress after offer/payment model.
  if (normalized === 'accepted') return 'in-progress'
  if (
    normalized === 'closed' ||
    normalized === 'expired' ||
    normalized === 'rejected' ||
    normalized === 'declined'
  ) {
    return 'closed'
  }
  if (
    normalized === 'in progress' ||
    normalized === 'in-progress' ||
    normalized === 'in review' ||
    normalized === 'in-review'
  ) {
    return 'in-progress'
  }
  // Anything unrecognized, including blank, becomes new / needs reply.
  return 'new'
}

/** Admin-facing labels: next action or settled state. */
export function commissionStatusLabel(status?: string | null): string {
  switch (commissionStatusKind(status)) {
    case 'awaiting-payment':
      return 'Awaiting payment'
    case 'closed':
      return 'Closed'
    case 'in-progress':
      return 'In Progress'
    default:
      // new kind reads as Needs reply on the admin desk.
      return 'Needs reply'
  }
}

/** Customer-facing labels for account desk lists and detail. */
export function customerCommissionStatusLabel(status?: string | null): string {
  switch (commissionStatusKind(status)) {
    case 'awaiting-payment':
      // Customer sees Offer ready when payment is waiting.
      return 'Offer ready'
    case 'closed':
      return 'Closed'
    case 'in-progress':
      return 'In progress'
    default:
      // new kind reads as Submitted on the customer account.
      return 'Submitted'
  }
}

// Pip color for the admin status chip beside the label.
export function commissionStatusPip(status?: string | null): AdminStatusPipKind {
  return PIP[commissionStatusKind(status)]
}

// True while the studio still owes a reply or active work.
export function isActiveCommissionStatus(status?: string | null): boolean {
  const kind = commissionStatusKind(status)
  return kind === 'new' || kind === 'awaiting-payment' || kind === 'in-progress'
}
