/** Title-case taxonomy tags and shared list helpers for materials/styles. */
/** Keep TAG_PATTERN in sync with TaxonomyNames.TAG_PATTERN / PersonNames.NAME_PATTERN. */

// Max materials chips on the admin ArtworkForm. Matches artwork-service limits.
export const TAXONOMY_MAX_MATERIALS = 3
// Max style chips on the admin ArtworkForm. Matches artwork-service limits.
export const TAXONOMY_MAX_STYLES = 3
// Shortest allowed material or style name after Title Case normalize.
export const TAXONOMY_MIN_NAME_LENGTH = 2
// Longest allowed material or style name. Matches DB column length 100.
export const TAXONOMY_MAX_NAME_LENGTH = 100

// Letters with optional space, apostrophe, or hyphen separators. Keep in sync with TaxonomyNames.
const TAG_PATTERN = new RegExp("^[\\p{L}]+(?:[ '\\-][\\p{L}]+)*$", 'u')
// Fancy apostrophes from Word or phones become a plain ASCII apostrophe before validate.
const APOSTROPHE_LIKE = /[\u2018\u2019\u02BC\u00B4\u0060]/g

/** Trim, collapse whitespace, normalize apostrophes, Title Case (matches TaxonomyNames). */
export function titleCaseTaxonomy(raw: string): string {
  // Normalize apostrophe variants and collapse repeated spaces before the character walk below.
  const cleaned = raw
    .replace(APOSTROPHE_LIKE, "'")
    .trim()
    .replace(/\s+/g, ' ')
  if (!cleaned) return ''
  let out = ''
  let capNext = true
  // Walk character by character so a hyphen or apostrophe restarts capitalization on the next letter, which handles hyphenated and multi-word names correctly.
  for (const char of cleaned) {
    if (/\s/.test(char) || char === '-' || char === "'") {
      out += char
      capNext = true
    } else if (capNext) {
      out += char.toUpperCase()
      capNext = false
    } else {
      out += char.toLowerCase()
    }
  }
  return out
}

/** True when normalized name matches length and letter/separator charset. */
export function isValidTaxonomyName(normalized: string): boolean {
  if (!normalized) return false
  if (
    normalized.length < TAXONOMY_MIN_NAME_LENGTH ||
    normalized.length > TAXONOMY_MAX_NAME_LENGTH
  ) {
    return false
  }
  return TAG_PATTERN.test(normalized)
}

/** Field-specific error or undefined when the draft tag is valid to add. */
export function validateTaxonomyName(
  value: string,
  label: string,
): string | undefined {
  const normalized = titleCaseTaxonomy(value)
  if (!normalized) return `Enter a ${label.toLowerCase()} to add.`
  if (normalized.length < TAXONOMY_MIN_NAME_LENGTH) {
    return `Each ${label.toLowerCase()} must be at least ${TAXONOMY_MIN_NAME_LENGTH} characters.`
  }
  if (normalized.length > TAXONOMY_MAX_NAME_LENGTH) {
    return `Each ${label.toLowerCase()} must be ${TAXONOMY_MAX_NAME_LENGTH} characters or fewer.`
  }
  if (!TAG_PATTERN.test(normalized)) {
    return `${label} can only include letters, spaces, hyphens, and apostrophes.`
  }
  return undefined
}

/** Deduplicate case-insensitively, Title Case, cap length (keeps invalid for form validation). */
export function normalizeTaxonomyList(
  raw: readonly string[] | null | undefined,
  max: number,
): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  if (!raw) return out
  for (const value of raw) {
    if (value == null) continue
    // Splits on commas, slashes, and ampersands so a legacy single string like 'Oak, Walnut' becomes two separate tags.
    for (const part of String(value).split(/[,/&]+/)) {
      const normalized = titleCaseTaxonomy(part)
      if (!normalized) continue
      const key = normalized.toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      out.push(normalized)
      // Stops as soon as the cap is hit instead of trimming afterward, so the loop never does extra work once the list is full.
      if (out.length >= max) return out
    }
  }
  return out
}

/** Display join for cards and meta rows (e.g. "Walnut, Maple"). */
export function joinTaxonomyLabels(tags: readonly string[] | null | undefined): string {
  if (!tags?.length) return ''
  return tags.filter((t) => t.trim()).join(', ')
}

/** Coerce API arrays or legacy single strings into a normalized list. */
// Older records may have stored materials or styles as one comma-joined string instead of an array. This keeps both shapes working.
export function coerceTaxonomyArray(
  value: string[] | string | null | undefined,
  max: number,
): string[] {
  if (Array.isArray(value)) return normalizeTaxonomyList(value, max)
  if (typeof value === 'string' && value.trim()) {
    return normalizeTaxonomyList([value], max)
  }
  return []
}
