// Shared admin desk claim helpers. Commission and order detail pages both need
// unauthorized-clears-session redirect, viewer lockedOut/canViewDetail/canUnassign,
// and the admin display name seeded from getAuthMe for offer/status/reject PATCH bodies.
import type { AssignedAdminFields } from './assignedAdmin'
import { isAssigned, isAssignedToEmail } from './assignedAdmin'
import { handleUnauthorizedError, isSuperAdminRole, type UserRole } from '@/lib/auth'

// Minimal router shape so pages can pass Next.js useRouter without importing it here.
type RouterLike = { replace: (href: string) => void }

/** Expired JWT clears the session then goes to sign in. Admin desk always clears (unlike account pages). */
export function handleAdminUnauthorized(err: unknown, router: RouterLike): boolean {
  // clearSession true wipes the HttpOnly JWT cookie path via /api/auth helpers.
  // onCleared then sends the browser to /sign-in for a fresh login.
  return handleUnauthorizedError(err, {
    clearSession: true,
    onCleared: () => router.replace('/sign-in'),
  })
}

export type AdminClaimState = {
  // Lowercased viewer email used for assignee compares on the row.
  viewerEmail: string | null
  // SUPER_ADMIN may clear any claim, not only their own.
  canSuperUnassign: boolean
  assigned: boolean
  // Locked when another admin holds the claim. Viewer cannot decide or update.
  lockedOut: boolean
  // Unassign for the assignee, or for SUPER_ADMIN on any claimed row.
  canUnassign: boolean
  // Detail GET allowed when the row is unassigned, assigned to the viewer, or the viewer is SUPER_ADMIN.
  // Non-super lockedOut viewers (claimed by another admin) redirect to the list instead of a grayed detail page.
  canViewDetail: boolean
}

/** Viewer claim state for the assignment card and decision/status gates. */
export function getAdminClaimState(
  row: AssignedAdminFields,
  viewer?: { email?: string | null; role?: UserRole | null },
): AdminClaimState {
  // Normalize email the same way assignedAdmin compares claim ownership.
  const viewerEmail = viewer?.email?.trim().toLowerCase() ?? null
  const canSuperUnassign = isSuperAdminRole(viewer?.role ?? null)
  const assigned = isAssigned(row)
  // Another admin holds the row. Non-super viewers cannot open detail (backend 403).
  const lockedOut = assigned && !isAssignedToEmail(row, viewerEmail)
  // Assignee or SUPER_ADMIN may clear the claim back to the inbox.
  const canUnassign = assigned && (isAssignedToEmail(row, viewerEmail) || canSuperUnassign)
  // Unassigned rows are viewable by all admins.
  // Locked out rows (claimed by another admin) are not viewable by non-super admins.
  const canViewDetail = canSuperUnassign || !lockedOut
  return { viewerEmail, canSuperUnassign, assigned, lockedOut, canUnassign, canViewDetail }
}

/** Trimmed first/last name from getAuthMe, required on every admin offer/status PATCH. */
export function adminNameFromAuthMe(profile: {
  firstName?: string
  lastName?: string
}): { firstName: string; lastName: string } {
  // Empty string (not undefined) so PATCH bodies always send both name keys.
  // commission-service and order-service stamp these onto the claim or status event.
  return {
    firstName: profile.firstName?.trim() ?? '',
    lastName: profile.lastName?.trim() ?? '',
  }
}
