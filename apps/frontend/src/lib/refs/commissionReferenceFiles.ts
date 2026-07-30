// Parse comma-separated filenames stored inside the commission description preamble.
// commission-service keeps reference names in the description text, not a separate table.
// mapCommissionFormToApi writes the "Reference images selected" line. This helper reads it back.
export function parseReferenceFilenames(raw?: string): string[] {
  // Empty or whitespace-only blobs yield no reference names.
  if (!raw?.trim()) return []
  // Split on commas, trim each token, then drop blanks.
  // Result goes to the admin commission detail UI as the reference file name list.
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}
