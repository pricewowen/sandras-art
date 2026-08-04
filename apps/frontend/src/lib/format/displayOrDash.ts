// Empty-safe display for detail meta rows: blank or whitespace becomes an em dash.

export function displayOrDash(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? ''
  return trimmed || '—'
}
