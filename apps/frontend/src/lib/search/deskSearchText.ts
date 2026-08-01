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

// True when every query token appears somewhere in the joined haystack.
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
  // Every remaining token must appear. Partial typed words still match via includes.
  return tokens.every((token) => hay.includes(token))
}

// Customer or staff name, email, and phone become searchable tokens.
function contactParts(row: DeskContact): string[] {
  // Drop blank strings so they do not dilute the haystack.
  return [row.firstName, row.lastName, row.email, row.phone].filter(
    (part): part is string => Boolean(part?.trim()),
  )
}

// Claim email, names, and Unassigned so staff can find rows by assignee.
function assigneeParts(row: AssignedAdminFields): string[] {
  // Unassigned rows still match a typed "unassigned" query.
  if (!isAssigned(row)) return ['unassigned']
  return [
    // Raw claim email from order-service or commission-service.
    row.assignedAdminEmail,
    row.assignedAdminFirstName,
    row.assignedAdminLastName,
    // Display helpers so typed names match the same chip text staff see.
    assignedAdminName(row),
    assigneeListLabel(row),
  ].filter((part): part is string => Boolean(part?.trim()))
}

// Raw method slug plus human label and address lines for fulfillment search.
function fulfillmentParts(row: DeskFulfillment): string[] {
  return [
    // Slug like pickup or dropoff from the service row.
    row.fulfillmentMethod,
    // Human label like Pickup in Calgary so staff can type either form.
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
  // Include numeric, plain string, and formatted CA$ so "1200" and "CA$1,200.00" both hit.
  return [value, String(value), formatPrice(value)]
}

// paidAt presence becomes paid or unpaid tokens for desk query matching.
function paidParts(paidAt?: string | null): string[] {
  // Stripe or stub payment success stamps paidAt on the service row.
  return paidAt?.trim() ? ['paid'] : ['unpaid']
}

// Searchable fragments for one shop order row from order-service.
export function orderDeskSearchParts(
  order: ShopOrder,
): Array<string | number | null | undefined> {
  // Contact, SO code, artwork snapshot, status, money, fulfillment, and claim.
  return [
    ...contactParts(order),
    // Numeric id still searchable when publicCode is missing on older rows.
    order.id,
    order.publicCode,
    // "Order SO…" label matches what the desk list shows.
    orderNumberLabel(order),
    order.artworkId,
    // Title snapshot at purchase time from order-service.
    order.artworkTitle,
    order.status,
    // Human status label so typed Preparing matches the chip text.
    orderStatusLabel(order.status),
    ...moneyParts(order.totalAmount),
    ...fulfillmentParts(order),
    ...assigneeParts(order),
    ...paidParts(order.paidAt),
  ]
}

// Searchable fragments for one commission request row from commission-service.
export function commissionDeskSearchParts(
  commission: Commission,
): Array<string | number | null | undefined> {
  // Contact, SR code, brief fields, both status wordings, offer, and claim.
  return [
    ...contactParts(commission),
    commission.id,
    commission.publicCode,
    // "Request SR…" label matches what the desk list shows.
    requestNumberLabel(commission),
    commission.pieceType,
    // Full description includes environment and mounting preamble lines.
    commission.description,
    commission.dimensions,
    commission.shape,
    commission.width,
    commission.height,
    commission.diameter,
    commission.dimUnit,
    // Mapped from constraints and inspiration on the public form.
    commission.colorPreferences,
    commission.stylePreferences,
    commission.timeline,
    commission.budgetRange,
    // Normalized CA$ range so older bare $ seeds still match typed queries.
    formatBudgetRangeLabel(commission.budgetRange),
    commission.status,
    // Both admin and customer status wording so either desk query matches.
    commissionStatusLabel(commission.status),
    customerCommissionStatusLabel(commission.status),
    commission.adminReply,
    // Offer amount from admin accept becomes searchable money tokens.
    ...moneyParts(commission.offerAmount),
    ...fulfillmentParts(commission),
    ...assigneeParts(commission),
    ...paidParts(commission.paidAt),
  ]
}

// Searchable fragments for one merged users-desk row from auth-service.
export function userDeskSearchParts(user: DeskContact & {
  kind?: string
  role?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
}): Array<string | number | null | undefined> {
  // Contact plus account kind, role, and address for the users sidebar search.
  return [
    ...contactParts(user),
    // customer or admin from the merged DeskUser row.
    user.kind,
    // ADMIN or SUPER_ADMIN when the row is staff.
    user.role,
    user.addressLine1,
    user.addressLine2,
  ]
}
