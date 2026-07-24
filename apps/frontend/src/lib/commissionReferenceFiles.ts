/** Comma-separated filenames stored inside the commission description blob. */
export function parseReferenceFilenames(raw?: string): string[] {
  if (!raw?.trim()) return []
  return raw
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
}

/** Short extension label for reference thumbnails without a URL. */
export function referenceExtLabel(filename: string): string {
  const ext = filename.includes('.')
    ? filename.slice(filename.lastIndexOf('.') + 1).trim()
    : ''
  return (ext || 'img').slice(0, 4).toUpperCase()
}
