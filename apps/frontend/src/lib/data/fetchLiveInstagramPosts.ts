import type { InstagramPost, InstagramImageSlide } from './instagramPosts'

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

// Converts an ISO timestamp into a short relative label, matching the style
// already used in the curated instagramPosts.ts data ("2 days ago", etc.).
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

async function fetchCarouselChildren(mediaId: string, token: string): Promise<InstagramImageSlide[]> {
    const url = `${GRAPH_BASE}/${mediaId}/children?fields=id,media_type,media_url&access_token=${token}`
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) return []

    const json = (await res.json()) as { data?: IgChildItem[] }
    const items = json.data ?? []

    return items
        .filter((child) => child.media_type === 'IMAGE')
        .map((child) => ({ src: child.media_url, alt: 'Studio Instagram post' }))
}

/**
 * Fetches live posts from the Instagram Graph API and converts them into the
 * same InstagramPost shape used by the curated fallback data, so InstagramFeed
 * doesn't need to know the difference.
 *
 * Returns null on any failure (missing token, network error, expired token,
 * etc.) — callers should fall back to the static instagramPosts.ts data.
 */
export async function fetchLiveInstagramPosts(limit = 8): Promise<InstagramPost[] | null> {
    const token = process.env.INSTAGRAM_ACCESS_TOKEN
    if (!token) return null

    try {
        const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp'
        const url = `${GRAPH_BASE}/me/media?fields=${fields}&limit=${limit}&access_token=${token}`
        const res = await fetch(url, { cache: 'no-store' })
        if (!res.ok) return null

        const json = (await res.json()) as { data?: IgMediaItem[] }
        const items = json.data ?? []
        if (items.length === 0) return null

        const posts: InstagramPost[] = []

        for (const item of items) {
            const timeAgo = toTimeAgo(item.timestamp)
            const alt = item.caption?.slice(0, 120) || 'Studio Instagram post'

            if (item.media_type === 'VIDEO') {
                if (!item.media_url) continue
                posts.push({
                    id: item.id,
                    type: 'video',
                    video: item.media_url,
                    poster: item.thumbnail_url || item.media_url,
                    alt,
                    timeAgo,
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
                })
                continue
            }

            // IMAGE
            if (!item.media_url) continue
            posts.push({
                id: item.id,
                type: 'image',
                image: item.media_url,
                alt,
                timeAgo,
            })
        }

        return posts.length > 0 ? posts : null
    } catch {
        return null
    }
}