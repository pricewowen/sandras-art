// Free-text search haystacks for admin/account desk lists (orders, requests, users).
// Token AND matching reuses searchQueryTokens from catalog search.
import {
  assignedAdminName,
  assigneeListLabel,
  isAssigned,
  type AssignedAdminFields,
} from '@/lib/assignedAdmin'
import {
  commissionStatusLabel,
  customerCommissionStatusLabel,
} from '@/lib/commissionStatus'
import { formatBudgetRangeLabel, formatPrice } from '@/lib/formatPrice'
import { orderStatusLabel } from '@/lib/orderStatus'
import { orderNumberLabel, requestNumberLabel } from '@/lib/publicRef'
import { searchQueryTokens } from '@/lib/search/artworkSearchText'
import { fulfillmentMethodLabel } from '@/lib/validation/fulfillment'
import type { Commission, ShopOrder } from '@/types'

type DeskContact = {
  firstName?: string | null
  lastName?: string | null
  email?: string | null
  phone?: string | null
}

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
  const tokens = searchQueryTokens(query)
  if (tokens.length === 0) return true
  const hay = parts
    .map((part) => (part == null ? '' : String(part).trim()))
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return tokens.every((token) => hay.includes(token))
}

function contactParts(row: DeskContact): string[] {
  return [row.firstName, row.lastName, row.email, row.phone].filter(
    (part): part is string => Boolean(part?.trim()),
  )
}

function assigneeParts(row: AssignedAdminFields): string[] {
  if (!isAssigned(row)) return ['unassigned']
  return [
    row.assignedAdminEmail,
    row.assignedAdminFirstName,
    row.assignedAdminLastName,
    assignedAdminName(row),
    assigneeListLabel(row),
  ].filter((part): part is string => Boolean(part?.trim()))
}

function fulfillmentParts(row: DeskFulfillment): string[] {
  return [
    row.fulfillmentMethod,
    fulfillmentMethodLabel(row.fulfillmentMethod),
    row.addressLine1,
    row.addressLine2,
    row.fulfillmentNotes,
  ].filter((part): part is string => Boolean(part?.trim()))
}

function moneyParts(amount: number | null | undefined): Array<string | number> {
  if (amount == null || !Number.isFinite(Number(amount))) return []
  const value = Number(amount)
  return [value, String(value), formatPrice(value)]
}

function paidParts(paidAt?: string | null): string[] {
  return paidAt?.trim() ? ['paid'] : ['unpaid']
}

/** Searchable fragments for one shop order row. */
export function orderDeskSearchParts(
  order: ShopOrder,
): Array<string | number | null | undefined> {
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

/** Searchable fragments for one commission request row. */
export function commissionDeskSearchParts(
  commission: Commission,
): Array<string | number | null | undefined> {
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

/** Searchable fragments for one merged users-desk row. */
export function userDeskSearchParts(user: DeskContact & {
  kind?: string
  role?: string | null
  addressLine1?: string | null
  addressLine2?: string | null
}): Array<string | number | null | undefined> {
  return [
    ...contactParts(user),
    user.kind,
    user.role,
    user.addressLine1,
    user.addressLine2,
  ]
}
