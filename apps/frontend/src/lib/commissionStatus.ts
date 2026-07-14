/** Backend statuses: New | In review | Accepted | Expired (reject). */
export type CommissionStatusKind = 'new' | 'in-review' | 'accepted' | 'rejected'

/**
 * Full class strings must stay static (not template-built).
 * Tailwind tree-shakes unused selectors inside `@layer components`;
 * dynamic `admin-status-badge--${kind}` caused --new/--accepted/etc. to be purged,
 * leaving only the gray base `.admin-status-badge` fill.
 */
const BADGE_CLASS: Record<CommissionStatusKind, string> = {
  new: 'admin-status-badge admin-status-badge--new',
  'in-review': 'admin-status-badge admin-status-badge--in-review',
  accepted: 'admin-status-badge admin-status-badge--accepted',
  rejected: 'admin-status-badge admin-status-badge--rejected',
}

const BADGE_CLASS_LG: Record<CommissionStatusKind, string> = {
  new: 'admin-status-badge admin-status-badge--lg admin-status-badge--new',
  'in-review':
    'admin-status-badge admin-status-badge--lg admin-status-badge--in-review',
  accepted: 'admin-status-badge admin-status-badge--lg admin-status-badge--accepted',
  rejected: 'admin-status-badge admin-status-badge--lg admin-status-badge--rejected',
}

export function commissionStatusKind(status?: string | null): CommissionStatusKind {
  const normalized = status?.trim().toLowerCase() ?? ''

  if (normalized === 'accepted') return 'accepted'
  if (normalized === 'expired' || normalized === 'rejected' || normalized === 'declined') {
    return 'rejected'
  }
  if (normalized === 'in review' || normalized === 'in-review') return 'in-review'
  return 'new'
}

export function commissionStatusLabel(status?: string | null): string {
  switch (commissionStatusKind(status)) {
    case 'accepted':
      return 'Accepted'
    case 'rejected':
      return 'Closed'
    case 'in-review':
      return 'In progress'
    default:
      return 'New'
  }
}

export function commissionStatusBadgeClass(status?: string | null, large = false): string {
  const kind = commissionStatusKind(status)
  return large ? BADGE_CLASS_LG[kind] : BADGE_CLASS[kind]
}

export function isActiveCommissionStatus(status?: string | null): boolean {
  const kind = commissionStatusKind(status)
  return kind === 'new' || kind === 'in-review'
}
