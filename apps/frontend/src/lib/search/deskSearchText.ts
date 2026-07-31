// Free-text search haystacks for admin and account desk lists (orders, requests, users).
// Token AND matching reuses searchQueryTokens from catalog search.
// Parts stay client-side. Filtering never calls the gateway again after the list loads.
// Desk list hop: page fetch (BFF then gateway then order/commission/auth service),
// then these haystacks filter rows in the browser.
import {
  assignedAdminName,
  assigneeListLabel,
  isAssigned,
  type AssignedAdminFields,
} from '@/lib/admin'
import {
  commissionStatusLabel,
  customerCommissionStatusLabel,
} from '@/lib/status'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/format'
import { orderStatusLabel } from '@/lib/status'
import { orderNumberLabel, requestNumberLabel } from '@/lib/refs'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission, ShopOrder } from '@/types'

// Shared name and contact fields from order, commission, and user desk rows.
type DeskContact = {
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  phone?: string | null
}

// Pickup or drop-off fields that staff may type into the desk search box.
type DeskFulfillment = {
  fulfillmentMethod?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
  fulfillmentNotes?: string | null
}

/** True when every query token appears somewhere in the joined haystack. */
export function matchesDeskQuery(
  query: string,
  parts: Array<string | number | null | undefined>,
): boolean {
  // Same AND token split as browse and header search.
  const tokens = searchQueryTokens(query)
  // Empty query means every row matches so the list stays unfiltered.
  if (tokens.length === 0) return true
  // Join parts into one lowercase haystack for simple includes checks.
  const hay = parts
    .map((part) => (part == null ? '' : String(part).trim()))
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return tokens.every((token) => hay.includes(token))
}

// Customer or staff name, email, and phone become searchable tokens.
function contactParts(row: DeskContact): string[] {
  return [row.firstName, row.lastName, row.email, row.phone].filter(
    (part): part is string => Boolean(part?.trim()),
  )
}

// Claim email, names, and Unassigned so staff can find rows by assignee.
function assigneeParts(row: AssignedAdminFields): string[] {
  // Unassigned rows still match a typed "unassigned" query.
  if (!isAssigned(row)) return ['unassigned']
  return [
    row.assignedAdminEmail,
    row.assignedAdminFirstName,
    row.assignedAdminLastName,
    assignedAdminName(row),
    assigneeListLabel(row),
  ].filter((part): part is string => Boolean(part?.trim()))
}

// Raw method slug plus human label and address lines for fulfillment search.
function fulfillmentParts(row: DeskFulfillment): string[] {
  return [
    row.fulfillmentMethod,
    fulfillmentMethodLabel(row.fulfillmentMethod),
    row.addressLine1,
    row.addressLine2,
    row.fulfillmentNotes,
  ].filter((part): part is string => Boolean(part?.trim()))
}

// Raw amount, string form, and CA$ label so typed prices can match.
function moneyParts(amount: number | null | undefined): Array<string | number> {
  if (amount == null || !Number.isFinite(Number(amount))) return []
  const value = Number(amount)
  return [value, String(value), formatPrice(value)]
}

// paidAt presence becomes paid or unpaid tokens for desk query matching.
function paidParts(paidAt?: string | null): string[] {
  return paidAt?.trim() ? ['paid'] : ['unpaid']
}

/** Searchable fragments for one shop order row from order-service. */
export function orderDeskSearchParts(
  order: ShopOrder,
): Array<string | number | null | undefined> {
  // Contact, SO code, artwork snapshot, status, money, fulfillment, and claim.
  return [
    ...contactParts(order),
    order.id,
    order.publicCode,
    orderNumberLabel(order),
    order.artworkId,
    order.artworkTitle,
    order.status,
    orderStatusLabel(order.status),
    ...moneyParts(order.totalAmount),
    ...fulfillmentParts(order),
    ...assigneeParts(order),
    ...paidParts(order.paidAt),
  ]
}

/** Searchable fragments for one commission request row from commission-service. */
export function commissionDeskSearchParts(
  commission: Commission,
): Array<string | number | null | undefined> {
  // Contact, SR code, brief fields, both status wordings, offer, and claim.
  return [
    ...contactParts(commission),
    commission.id,
    commission.publicCode,
    requestNumberLabel(commission),
    commission.pieceType,
    commission.description,
    commission.dimensions,
    commission.shape,
    commission.width,
    commission.height,
    commission.diameter,
    commission.dimUnit,
    commission.colorPreferences,
    commission.stylePreferences,
    commission.timeline,
    commission.budgetRange,
    formatBudgetRangeLabel(commission.budgetRange),
    commission.status,
    // Both admin and customer status wording so either desk query matches.
    commissionStatusLabel(commission.status),
    customerCommissionStatusLabel(commission.status),
    commission.adminReply,
    ...moneyParts(commission.offerAmount),
    ...fulfillmentParts(commission),
    ...assigneeParts(commission),
    ...paidParts(commission.paidAt),
  ]
}

/** Searchable fragments for one merged users-desk row from auth-service. */
export function userDeskSearchParts(user: DeskContact & {
  kind?: string
  role?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
}): Array<string | number | null | undefined> {
  // Contact plus account kind, role, and address for the users sidebar search.
  return [
    ...contactParts(user),
    user.kind,
    user.role,
    user.addressLine1,
    user.addressLine2,
  ]
}
