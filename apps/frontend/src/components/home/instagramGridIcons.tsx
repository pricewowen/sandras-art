// Homepage Instagram grid badges. Stacked cards for carousel, play square for video.
// Sized larger than Instagram defaults so they read on the studio feed.
import type { InstagramPost } from '@/lib/data/instagramPosts'

// Shared pixel size for corner media-type badges on feed cards.
const BADGE_SIZE = 28

// Stacked-card glyph used when post.type is carousel.
function InstagramCarouselBadge() {
  return (
    <svg
      className="instafeed-card__badge-icon"
      aria-hidden
      fill="currentColor"
      height={BADGE_SIZE}
      role="img"
      viewBox="0 0 24 24"
      width={BADGE_SIZE}
    >
      <path d="M18.5 3.5h-9A2.5 2.5 0 0 0 7 6v.5h9.5A2.5 2.5 0 0 1 19 9v9.5h.5a2.5 2.5 0 0 0 2.5-2.5v-9a2.5 2.5 0 0 0-2.5-2.5h-1Z" />
      <path d="M15.5 7.5h-9A2.5 2.5 0 0 0 4 10v9a2.5 2.5 0 0 0 2.5 2.5h9a2.5 2.5 0 0 0 2.5-2.5v-9a2.5 2.5 0 0 0-2.5-2.5Z" />
    </svg>
  )
}

// Play-square glyph used when post.type is video.
function InstagramVideoBadge() {
  return (
    <svg
      className="instafeed-card__badge-icon"
      aria-hidden
      fill="currentColor"
      height={BADGE_SIZE}
      role="img"
      viewBox="0 0 24 24"
      width={BADGE_SIZE}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6 5.25h12A2.75 2.75 0 0 1 20.75 8v8A2.75 2.75 0 0 1 18 18.75H6A2.75 2.75 0 0 1 3.25 16V8A2.75 2.75 0 0 1 6 5.25Zm3.9 3.05v7.4L16.35 12 9.9 8.3Z"
      />
    </svg>
  )
}

// Filled heart for Explore-style hover overlay stats.
export function InstagramLikeIcon() {
  return (
    <svg
      aria-hidden
      fill="currentColor"
      height={20}
      role="img"
      viewBox="0 0 48 48"
      width={20}
    >
      <path d="M34.6 3.1c-4.5 0-7.9 1.8-10.6 5.6-2.7-3.7-6.1-5.5-10.6-5.5C6 3.1 0 9.6 0 17.6c0 7.3 5.4 12 10.6 16.5.6.5 1.3 1.1 1.9 1.7l2.3 2c4.4 3.9 6.6 5.9 7.6 6.5.5.3 1.1.5 1.6.5s1.1-.2 1.6-.5c1-.6 2.8-2.2 7.8-6.8l2-1.8c.7-.6 1.3-1.2 2-1.7C42.7 29.6 48 25 48 17.6c0-8-6-14.5-13.4-14.5z" />
    </svg>
  )
}

// Filled comment bubble for Explore-style hover overlay stats.
export function InstagramCommentIcon() {
  return (
    <svg
      aria-hidden
      fill="currentColor"
      height={20}
      role="img"
      viewBox="0 0 24 24"
      width={20}
    >
      <path d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z" />
    </svg>
  )
}

// Renders the corner badge for carousel or video. Image posts return null.
// type comes from the mapped InstagramPost after Graph media_type normalization.
export function InstagramMediaTypeBadge({ type }: { type: InstagramPost['type'] }) {
  // Plain IMAGE posts stay clean. Only CAROUSEL_ALBUM and VIDEO get a glyph.
  if (type === 'image') return null
  return (
    <span className="instafeed-card__badge" aria-hidden>
      {/* carousel uses stacked cards. Anything else at this point is treated as video. */}
      {type === 'carousel' ? <InstagramCarouselBadge /> : <InstagramVideoBadge />}
    </span>
  )
}
