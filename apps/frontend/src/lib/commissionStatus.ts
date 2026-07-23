import type { AdminStatusPipKind } from '@/components/admin/AdminStatusPip'

/** Backend statuses: New | In Progress | Accepted | Closed */
export type CommissionStatusKind = 'new' | 'in-progress' | 'accepted' | 'closed'

// Maps each normalized kind to a pip color on admin desk rows.
const PIP: Record<CommissionStatusKind, AdminStatusPipKind> = {
  new: 'incomplete',
  'in-progress': 'partial',
  accepted: 'complete',
  closed: 'cancelled',
}

// Backend status string to one UI kind used by labels and pip color.
export function commissionStatusKind(status?: string | null): CommissionStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  if (normalized === 'accepted') return 'accepted'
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
  return 'new'
}

/** Admin-facing labels: next action or settled state. */
export function commissionStatusLabel(status?: string | null): string {
  switch (commissionStatusKind(status)) {
    case 'accepted':
      return 'Approved'
    case 'closed':
      return 'Closed'
    case 'in-progress':
      return 'In Progress'
    default:
      return 'Needs reply'
  }
}

/** Customer-facing labels for account desk lists and detail. */
export function customerCommissionStatusLabel(status?: string | null): string {
  switch (commissionStatusKind(status)) {
    case 'accepted':
      return 'Accepted'
    case 'closed':
      return 'Closed'
    case 'in-progress':
      return 'In progress'
    default:
      return 'Submitted'
  }
}

export function commissionStatusPip(status?: string | null): AdminStatusPipKind {
  return PIP[commissionStatusKind(status)]
}

// True while the studio still owes a reply or active work.
export function isActiveCommissionStatus(status?: string | null): boolean {
  const kind = commissionStatusKind(status)
  return kind === 'new' || kind === 'in-progress'
}
