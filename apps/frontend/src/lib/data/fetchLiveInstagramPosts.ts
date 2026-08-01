import type { InstagramPost } from './instagramPosts'
import { resolveInstagramAccessToken } from './resolveInstagramAccessToken'

// Raw media types returned by the Instagram Graph API.
type IgMediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'

// One Graph media row before it becomes an InstagramPost for the grid.
interface IgMediaItem {
  id: string
  // Used as alt text after a short truncate.
  caption?: string
  media_type: IgMediaType
  // Cover or image URL. Required for IMAGE and CAROUSEL_ALBUM tiles.
  media_url?: string
  // Prefer this poster URL for VIDEO tiles.
  thumbnail_url?: string
  // Opens the Instagram post in a new tab from the homepage grid.
  permalink: string
  timestamp: string
  like_count?: number
  comments_count?: number
}

// Public Instagram Graph host. Token still comes from auth-service Key Vault.
const GRAPH_BASE = 'https://graph.instagram.com'

// Discriminated result so the homepage can show posts or a friendly error state.
export type LiveInstagramResult =
  | { ok: true; posts: InstagramPost[]; mediaCount: number }
  | { ok: false; reason: 'missing_token' | 'unavailable' }

// Coerce Graph count fields into a non-negative integer.
function asCount(value: unknown): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0
}

// Fetches the latest posts from Instagram Graph API.
// Missing token, network failure, or empty feed returns ok false so the caller can show an error notice.
// Homepage shows cover thumbnails only (no carousel children or video playback).
export async function fetchLiveInstagramPosts(limit = 4): Promise<LiveInstagramResult> {
  // Token from auth Key Vault only (Desk Studio settings). Soft-fail when missing.
  const token = await resolveInstagramAccessToken()
  // Without a token the homepage shows the missing-token notice instead of a grid.
  if (!token?.trim()) {
    return { ok: false, reason: 'missing_token' }
  }

  try {
    // Account total + latest media (with engagement) in parallel.
    const fields =
      'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count'
    const [userRes, mediaRes] = await Promise.all([
      // media_count for the "see all" style total on the homepage.
      fetch(`${GRAPH_BASE}/me?fields=media_count&access_token=${token}`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
      }),
      // Latest N posts. limit defaults to 4 for the homepage grid.
      fetch(
        `${GRAPH_BASE}/me/media?fields=${fields}&limit=${limit}&access_token=${token}`,
        { cache: 'no-store', signal: AbortSignal.timeout(8_000) },
      ),
    ])

    const mediaJson = (await mediaRes.json()) as {
      data?: IgMediaItem[]
      error?: { message?: string; type?: string; code?: number }
    }

    // Non-OK Graph responses become unavailable so the UI can show a soft error.
    if (!mediaRes.ok) {
      console.warn(
        '[instagram] Graph /me/media failed',
        mediaRes.status,
        mediaJson.error?.message ?? mediaJson,
      )
      return { ok: false, reason: 'unavailable' }
    }

    let mediaCount = 0
    // media_count is best-effort. A failed /me call still lets posts render.
    if (userRes.ok) {
      const userJson = (await userRes.json()) as { media_count?: number }
      mediaCount = asCount(userJson.media_count)
    }

    const items = mediaJson.data ?? []
    // Empty feed is treated as unavailable rather than an empty success grid.
    if (items.length === 0) return { ok: false, reason: 'unavailable' }

    const posts: InstagramPost[] = []

    for (const item of items) {
      // Skip rows without a permalink the grid can link to.
      if (!item.permalink?.trim()) continue

      // Caption is truncated for alt text so long posts do not bloat the DOM.
      const alt = item.caption?.slice(0, 120) || 'Studio Instagram post'
      const permalink = item.permalink.trim()
      const likeCount = asCount(item.like_count)
      const commentsCount = asCount(item.comments_count)

      if (item.media_type === 'VIDEO') {
        // Prefer the video poster, then fall back to media_url when needed.
        const image = item.thumbnail_url || item.media_url
        if (!image) continue
        posts.push({
          id: item.id,
          type: 'video',
          image,
          alt,
          permalink,
          likeCount,
          commentsCount,
        })
        continue
      }

      if (item.media_type === 'CAROUSEL_ALBUM') {
        // Cover only. Child slides are not fetched for the homepage grid.
        if (!item.media_url) continue
        posts.push({
          id: item.id,
          type: 'carousel',
          image: item.media_url,
          alt,
          permalink,
          likeCount,
          commentsCount,
        })
        continue
      }

      // IMAGE and any other type with a media_url become a simple image tile.
      if (!item.media_url) continue
      posts.push({
        id: item.id,
        type: 'image',
        image: item.media_url,
        alt,
        permalink,
        likeCount,
        commentsCount,
      })
    }

    // Mapping can drop every row when media URLs are missing.
    if (posts.length === 0) return { ok: false, reason: 'unavailable' }
    // Prefer Graph media_count. Fall back to at least what we returned.
    return {
      ok: true,
      posts,
      mediaCount: Math.max(mediaCount, posts.length),
    }
  } catch (err) {
    // Network or JSON failures become unavailable so the homepage stays soft.
    console.warn('[instagram] fetch failed', err)
    return { ok: false, reason: 'unavailable' }
  }
}
