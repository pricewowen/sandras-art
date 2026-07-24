// Shared helpers for staff claim snapshots on orders and commission requests.

// Claim fields stamped when an admin takes ownership of a desk row.
export type AssignedAdminFields = {
  assignedAdminEmail?: string | null
  assignedAdminFirstName?: string | null
  assignedAdminLastName?: string | null
  assignedAt?: string | null
}

// Prefer first and last name, then fall back to the claim email.
export function assignedAdminName(row: AssignedAdminFields): string {
  const name = `${row.assignedAdminFirstName ?? ''} ${row.assignedAdminLastName ?? ''}`.trim()
  if (name) return name
  return (row.assignedAdminEmail ?? '').trim()
}

// True when any non-blank claim email is present on the row.
export function isAssigned(row: AssignedAdminFields): boolean {
  return Boolean(row.assignedAdminEmail?.trim())
}

// Case-insensitive compare of the claim email to the signed-in admin.
export function isAssignedToEmail(row: AssignedAdminFields, email: string | null): boolean {
  if (!email || !row.assignedAdminEmail) return false
  return row.assignedAdminEmail.trim().toLowerCase() === email.trim().toLowerCase()
}

/** List-row label: Unassigned or first name (falls back to full name / email). */
export function assigneeListLabel(row: AssignedAdminFields): string {
  if (!isAssigned(row)) return 'Unassigned'
  // Desk lists prefer the short first name when it exists.
  const first = row.assignedAdminFirstName?.trim()
  if (first) return first
  return assignedAdminName(row) || 'Assigned'
}
