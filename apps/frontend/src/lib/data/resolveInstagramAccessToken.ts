/**
 * Resolves the Instagram Graph access token for the homepage feed.
 * Reads from auth-service (Azure Key Vault via internal endpoint).
 * No env fallback — Studio settings is the single rotate path.
 */
export async function resolveInstagramAccessToken(): Promise<string | null> {
  const authBase = (
    process.env.AUTH_SERVICE_URL ||
    process.env.AUTH_SERVICE_BASE_URL ||
    'http://localhost:8083'
  ).replace(/\/$/, '')
  const secret = process.env.INTERNAL_SERVICE_SECRET?.trim()

  if (!secret) {
    console.warn('[instagram] INTERNAL_SERVICE_SECRET missing; cannot load Graph token')
    return null
  }

  try {
    const res = await fetch(`${authBase}/api/v1/auth/internal/instagram-settings`, {
      headers: { 'X-Internal-Secret': secret },
      cache: 'no-store',
    })
    if (res.ok) {
      const json = (await res.json()) as {
        data?: { accessToken?: string }
      }
      const token = json.data?.accessToken?.trim()
      if (token) return token
    } else {
      console.warn('[instagram] auth internal token lookup failed', res.status)
    }
  } catch (err) {
    console.warn('[instagram] auth internal token lookup error', err)
  }

  return null
}
