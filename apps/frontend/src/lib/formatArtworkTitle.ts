/** Quoted artwork title helpers. Titles are stored in the DB as `"Name"`. */

// Match straight and curly quote characters stripped during editing.
const QUOTE_CHARS = /["\u201C\u201D]/g

/** Strip surrounding/interior quote characters for caret math and validation. */
export function stripArtworkTitleQuotes(title: string): string {
  return title.replace(QUOTE_CHARS, '')
}

/** Always return `"inner"` (phone-mask style). */
export function wrapArtworkTitleQuotes(inner: string): string {
  return `"${stripArtworkTitleQuotes(inner)}"`
}

/**
 * Format an input value to always be `"content"`, like auto-formatting a phone number.
 * Returns the formatted string and the caret index that should sit inside the quotes.
 */
export function formatQuotedTitleMask(
  raw: string,
  selectionStart: number | null,
): { value: string; caret: number } {
  const sel = Math.max(0, selectionStart ?? raw.length)
  const beforeCaret = raw.slice(0, sel)
  const significantBefore = stripArtworkTitleQuotes(beforeCaret).length
  const value = wrapArtworkTitleQuotes(raw)
  // Caret lives after the opening quote plus the same number of name characters.
  const caret = Math.min(1 + significantBefore, Math.max(1, value.length - 1))
  return { value, caret }
}

/** Clamp caret so it cannot leave the editable interior between quotes. */
export function clampQuotedTitleCaret(value: string, caret: number): number {
  if (value.length < 2) return 0
  return Math.max(1, Math.min(caret, value.length - 1))
}
