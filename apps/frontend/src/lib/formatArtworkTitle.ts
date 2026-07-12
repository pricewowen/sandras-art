/** Display artwork titles in quotes, e.g. Amber Grove → "Amber Grove". */
export function formatArtworkTitle(title: string): string {
  const trimmed = title.trim()
  if (!trimmed) return ''

  const alreadyQuoted =
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith('\u201C') && trimmed.endsWith('\u201D'))

  if (alreadyQuoted) return trimmed
  return `"${trimmed}"`
}
