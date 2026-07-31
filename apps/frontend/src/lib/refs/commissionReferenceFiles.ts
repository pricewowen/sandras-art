/** Comma-separated filenames stored inside the commission description blob. */
// commission-service keeps reference names in the description text, not a separate table.
export function parseReferenceFilenames(raw?: string): string[] {
  // Empty or whitespace-only blobs yield no reference names.
  if (!raw?.trim()) return []
  // Split on commas, trim each token, then drop blanks.
  // Result goes to the commission form UI as the reference file name list.
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}
