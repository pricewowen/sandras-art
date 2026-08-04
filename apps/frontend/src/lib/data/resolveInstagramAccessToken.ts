import { normalizeServiceBaseUrl } from '@/lib/http/normalizeServiceBaseUrl'

/**
 * Resolves the Instagram Graph access token for the homepage feed.
 * Reads from auth-service (Azure Key Vault via internal endpoint).
 * No env fallback. Studio settings is the single rotate path.
 */
export async function resolveInstagramAccessToken(): Promise<string | null> {
  // Server-side only. Browser never calls auth-service :8083 directly.
  const authBase = normalizeServiceBaseUrl(
    process.env.AUTH_SERVICE_URL || process.env.AUTH_SERVICE_BASE_URL,
    'http://localhost:8083',
  )
  // Shared internal secret. Same value auth-service checks on service-to-service hops.
  const secret = process.env.INTERNAL_SERVICE_SECRET?.trim()

  if (!secret) {
    // Soft-fail: homepage shows missing-token notice instead of throwing.
    console.warn('[instagram] INTERNAL_SERVICE_SECRET missing; cannot load Graph token')
    return null
  }

  try {
    // Internal GET. X-Internal-Secret then auth-service then Key Vault token value.
    // Short timeout so a down auth-service does not stall the whole homepage SSR.
    const res = await fetch(`${authBase}/api/v1/auth/internal/instagram-settings`, {
      headers: { 'X-Internal-Secret': secret },
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    })
    if (res.ok) {
      const json = (await res.json()) as {
        data?: { accessToken?: string }
      }
      // Full token goes next into Instagram Graph calls in fetchLiveInstagramPosts.
      const token = json.data?.accessToken?.trim()
      if (token) return token
    } else {
      // Non-OK still soft-fails. Homepage shows unavailable or missing-token UI.
      console.warn('[instagram] auth internal token lookup failed', res.status)
    }
  } catch (err) {
    // Network or parse failure becomes null so the homepage stays soft.
    console.warn('[instagram] auth internal token lookup error', err)
  }

  // Caller treats null as missing_token or unavailable after Graph attempts.
  return null
}
