/**
 * CAD price input mask. Display always starts with CA$, stored value is amount only.
 * Amount digits go to artwork create or update FormData after the admin form validates.
 */

// Fixed prefix shown in price inputs. Amount digits sit after this string.
export const CAD_PRICE_PREFIX = 'CA$'

/** Strip currency symbols / grouping down to the editable amount. */
export function stripCadPricePrefix(value: string): string {
  // Remove CA$, bare $, commas, and spaces so only the amount remains.
  return value
    .replace(/CA\$/gi, '')
    .replace(/\$/g, '')
    .replace(/,/g, '')
    .replace(/\s/g, '')
}

/** Always return CA$ + amount (phone-mask style). */
export function wrapCadPricePrefix(amount: string): string {
  // Re-apply the prefix after stripping so duplicate CA$ never stacks.
  return `${CAD_PRICE_PREFIX}${stripCadPricePrefix(amount)}`
}

/**
 * Format an input value to always start with CA$.
 * Returns the formatted string and a caret index that stays after the prefix.
 */
export function formatCadPriceMask(
  raw: string,
  selectionStart: number | null,
): { value: string; caret: number } {
  // Treat a missing selection as the end of the raw string.
  const sel = Math.max(0, selectionStart ?? raw.length)
  const beforeCaret = raw.slice(0, sel)
  // Count amount characters before the caret so we can restore position after wrap.
  const significantBefore = stripCadPricePrefix(beforeCaret).length
  const value = wrapCadPricePrefix(raw)
  const caret = Math.min(
    CAD_PRICE_PREFIX.length + significantBefore,
    value.length,
  )
  // Never let the caret sit inside the CA$ prefix itself.
  return { value, caret: Math.max(CAD_PRICE_PREFIX.length, caret) }
}

/** Clamp caret so it cannot enter or delete the CA$ prefix. */
export function clampCadPriceCaret(value: string, caret: number): number {
  // Lower bound is after the prefix. Upper bound is the end of the string.
  return Math.max(CAD_PRICE_PREFIX.length, Math.min(caret, value.length))
}
