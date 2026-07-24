/** Comma-separated filenames stored inside the commission description blob. */
export function parseReferenceFilenames(raw?: string): string[] {
  // Empty or whitespace-only blobs yield no reference names.
  if (!raw?.trim()) return []
  // Split on commas, trim each token, then drop blanks.
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}
