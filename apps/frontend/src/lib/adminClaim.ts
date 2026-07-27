// Shared admin desk claim helpers. Commission and order detail pages both need
// unauthorized-clears-session redirect, viewer lockedOut/canUnassign, and the
// admin display name seeded from getAuthMe for offer/status/reject PATCH bodies.
import type { AssignedAdminFields } from '@/lib/assignedAdmin'
import { isAssigned, isAssignedToEmail } from '@/lib/assignedAdmin'
import { handleUnauthorizedError } from '@/lib/authApiError'
import { getJwtEmail, getUserRole, isSuperAdminRole } from '@/lib/auth'

type RouterLike = { replace: (href: string) => void }

/** Expired JWT clears the session then goes to sign in. Admin desk always clears (unlike account pages). */
export function handleAdminUnauthorized(err: unknown, router: RouterLike): boolean {
  return handleUnauthorizedError(err, {
    clearSession: true,
    onCleared: () => router.replace('/sign-in'),
  })
}

export type AdminClaimState = {
  viewerEmail: string | null
  canSuperUnassign: boolean
  assigned: boolean
  // Locked when another admin holds the claim. Viewer cannot decide or update.
  lockedOut: boolean
  // Unassign for the assignee, or for SUPER_ADMIN on any claimed row.
  canUnassign: boolean
}

/** Viewer claim state for the assignment card and decision/status gates. */
export function getAdminClaimState(row: AssignedAdminFields): AdminClaimState {
  // JWT email from the browser cookie. Compared to assignedAdminEmail on the row.
  const viewerEmail = getJwtEmail()
  // SUPER_ADMIN can unassign any claim. Regular ADMIN only their own.
  const canSuperUnassign = isSuperAdminRole(getUserRole())
  const assigned = isAssigned(row)
  // Another admin holds the row. Viewer can read but not decide or update status.
  const lockedOut = assigned && !isAssignedToEmail(row, viewerEmail)
  // Assignee or SUPER_ADMIN may clear the claim back to the inbox.
  const canUnassign = assigned && (isAssignedToEmail(row, viewerEmail) || canSuperUnassign)
  return { viewerEmail, canSuperUnassign, assigned, lockedOut, canUnassign }
}

/** Trimmed first/last name from getAuthMe, required on every admin offer/status PATCH. */
export function adminNameFromAuthMe(profile: {
  firstName?: string
  lastName?: string
}): { firstName: string; lastName: string } {
  return {
    firstName: profile.firstName?.trim() ?? '',
    lastName: profile.lastName?.trim() ?? '',
  }
}
