/**
 * Normalizes microservice base URLs from env/config.
 * Accepts values with or without an http(s) scheme.
 */
export function normalizeServiceBaseUrl(
  url: string | null | undefined,
  defaultUrl: string,
): string {
  if (url == null || url.trim() === '') {
    return defaultUrl
  }
  let trimmed = url.trim()
  while (trimmed.endsWith('/')) {
    trimmed = trimmed.slice(0, -1)
  }
  if (trimmed === '') {
    return defaultUrl
  }
  const lower = trimmed.toLowerCase()
  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return trimmed
  }
  if (isLocalHost(trimmed)) {
    return `http://${trimmed}`
  }
  return `https://${trimmed}`
}

function isLocalHost(urlWithoutScheme: string): boolean {
  let hostPart = urlWithoutScheme
  const slash = hostPart.indexOf('/')
  if (slash >= 0) {
    hostPart = hostPart.slice(0, slash)
  }
  const colon = hostPart.indexOf(':')
  if (colon >= 0) {
    hostPart = hostPart.slice(0, colon)
  }
  return hostPart.toLowerCase() === 'localhost' || hostPart === '127.0.0.1'
}
