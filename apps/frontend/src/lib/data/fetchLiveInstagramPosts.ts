import type { InstagramPost, InstagramImageSlide } from './instagramPosts'

// Raw media types returned by the Instagram Graph API.
type IgMediaType = 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM'

interface IgMediaItem {
  id: string
  caption?: string
  media_type: IgMediaType
  media_url?: string
  thumbnail_url?: string
  permalink: string
  timestamp: string
}

interface IgChildItem {
  id: string
  media_type: 'IMAGE' | 'VIDEO'
  media_url: string
}

const GRAPH_BASE = 'https://graph.instagram.com'

// Discriminated result so the homepage can show posts or a friendly error state.
export type LiveInstagramResult =
  | { ok: true; posts: InstagramPost[] }
  | { ok: false; reason: 'missing_token' | 'unavailable' }

// Human-readable relative time from an ISO timestamp for feed cards.
function toTimeAgo(isoTimestamp: string): string {
  const then = new Date(isoTimestamp).getTime()
  const now = Date.now()
  const diffMs = now - then
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays <= 0) return 'Today'
  if (diffDays === 1) return '1 day ago'
  if (diffDays < 7) return `${diffDays} days ago`

  const diffWeeks = Math.floor(diffDays / 7)
  if (diffWeeks === 1) return '1 week ago'
  if (diffWeeks < 5) return `${diffWeeks} weeks ago`

  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths <= 1) return '1 month ago'
  return `${diffMonths} months ago`
}

// Fetch child images for a carousel album post.
async function fetchCarouselChildren(
  mediaId: string,
  token: string,
): Promise<InstagramImageSlide[]> {
  const url = `${GRAPH_BASE}/${mediaId}/children?fields=id,media_type,media_url&access_token=${token}`
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) return []

  const json = (await res.json()) as { data?: IgChildItem[] }
  const items = json.data ?? []

  // Only image children become slides. Video children are skipped.
  return items
    .filter((child) => child.media_type === 'IMAGE')
    .map((child) => ({ src: child.media_url, alt: 'Studio Instagram post' }))
}

/**
 * Fetches the latest posts from Instagram Graph API.
 * Missing token, network failure, or empty feed returns ok false so the caller can show an error notice.
 */
export async function fetchLiveInstagramPosts(limit = 8): Promise<LiveInstagramResult> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN
  if (!token?.trim()) {
    return { ok: false, reason: 'missing_token' }
  }

  try {
    const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
    const url = `${GRAPH_BASE}/me/media?fields=${fields}&limit=${limit}&access_token=${token}`
    const res = await fetch(url, { cache: 'no-store' })
    const json = (await res.json()) as {
      data?: IgMediaItem[]
      error?: { message?: string; type?: string; code?: number }
    }

    if (!res.ok) {
      // warn (not error) so Next.js RSC does not surface an overlay for expected Meta failures
      console.warn(
        '[instagram] Graph /me/media failed',
        res.status,
        json.error?.message ?? json,
      )
      return { ok: false, reason: 'unavailable' }
    }

    const items = json.data ?? []
    if (items.length === 0) return { ok: false, reason: 'unavailable' }

    const posts: InstagramPost[] = []

    for (const item of items) {
      if (!item.permalink?.trim()) continue

      const timeAgo = toTimeAgo(item.timestamp)
      const alt = item.caption?.slice(0, 120) || 'Studio Instagram post'
      const permalink = item.permalink.trim()

      if (item.media_type === 'VIDEO') {
        if (!item.media_url) continue
        posts.push({
          id: item.id,
          type: 'video',
          video: item.media_url,
          poster: item.thumbnail_url || item.media_url,
          alt,
          timeAgo,
          permalink,
        })
        continue
      }

      if (item.media_type === 'CAROUSEL_ALBUM') {
        const slides = await fetchCarouselChildren(item.id, token)
        if (slides.length === 0) continue
        posts.push({
          id: item.id,
          type: 'carousel',
          slides,
          timeAgo,
          permalink,
        })
        continue
      }

      // Default path treats remaining items as single images.
      if (!item.media_url) continue
      posts.push({
        id: item.id,
        type: 'image',
        image: item.media_url,
        alt,
        timeAgo,
        permalink,
      })
    }

    if (posts.length === 0) return { ok: false, reason: 'unavailable' }
    return { ok: true, posts }
  } catch (err) {
    console.warn('[instagram] fetch failed', err)
    return { ok: false, reason: 'unavailable' }
  }
}
