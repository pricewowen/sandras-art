// Live Instagram Graph post mapped for the homepage thumbnail grid.
// Built in fetchLiveInstagramPosts after auth-service returns the Graph token.
export type InstagramPost = {
  id: string
  // Drives badge or icon treatment on the homepage tile.
  type: 'image' | 'carousel' | 'video'
  /** Cover thumbnail (first image, or video poster). */
  image: string
  // Used as the image alt attribute on the grid tile.
  alt: string
  // Opens the Instagram post in a new tab from the homepage grid.
  permalink: string
  likeCount: number
  commentsCount: number
}

/** Format engagement counts the way Instagram Explore does (60.2K, 1.1M). */
export function formatInstagramCount(value: number): string {
  // Guard NaN and negatives so badges never show junk.
  const n = Math.max(0, Math.floor(Number.isFinite(value) ? value : 0))
  if (n < 1000) return String(n)
  if (n < 1_000_000) {
    // Thousands with one decimal, then drop a trailing .0.
    const trimmed = (n / 1000).toFixed(1).replace(/\.0$/, '')
    return `${trimmed}K`
  }
  // Millions with one decimal, then drop a trailing .0.
  const trimmed = (n / 1_000_000).toFixed(1).replace(/\.0$/, '')
  return `${trimmed}M`
}
