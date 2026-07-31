// Shared helpers for staff claim snapshots on orders and commission requests.
// Claim fields come from order-service or commission-service after an admin takes ownership.
import { contactInfo } from '@/lib/data/contact'

// Claim fields stamped when an admin takes ownership of a desk row.
export type AssignedAdminFields = {
  // Durable claim key. Compared case-insensitively to the signed-in admin email.
  assignedAdminEmail?: string | null
  assignedAdminFirstName?: string | null
  assignedAdminLastName?: string | null
  // ISO timestamp from the service when the claim was taken.
  assignedAt?: string | null
}

// Prefer first and last name, then fall back to the claim email.
export function assignedAdminName(row: AssignedAdminFields): string {
  const name = `${row.assignedAdminFirstName ?? ''} ${row.assignedAdminLastName ?? ''}`.trim()
  if (name) return name
  // Email is the durable claim key when names were never stored.
  return (row.assignedAdminEmail ?? '').trim()
}

// True when any non-blank claim email is present on the row.
export function isAssigned(row: AssignedAdminFields): boolean {
  return Boolean(row.assignedAdminEmail?.trim())
}

// Case-insensitive compare of the claim email to the signed-in admin.
export function isAssignedToEmail(row: AssignedAdminFields, email: string | null): boolean {
  // Missing either side means the row is not owned by this admin.
  if (!email || !row.assignedAdminEmail) return false
  return row.assignedAdminEmail.trim().toLowerCase() === email.trim().toLowerCase()
}

/** List-row label: Unassigned or first name (falls back to full name / email). */
export function assigneeListLabel(row: AssignedAdminFields): string {
  if (!isAssigned(row)) return 'Unassigned'
  // Desk lists prefer the short first name when it exists.
  const first = row.assignedAdminFirstName?.trim()
  if (first) return first
  // Full name or email keeps the chip readable when first name is blank.
  return assignedAdminName(row) || 'Assigned'
}

// Customer follow-up mailto: assigned admin when claimed, else public studio inbox.
export function followUpEmail(row: AssignedAdminFields): string {
  const assigned = row.assignedAdminEmail?.trim()
  if (assigned) return assigned
  return contactInfo.email
}
