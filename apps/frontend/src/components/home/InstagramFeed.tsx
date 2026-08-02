// Home Instagram grid. Server component with soft-fail when Graph API is down.
// Data hop: fetchLiveInstagramPosts then Graph API then cards with permalinks.
// Token status is managed on the admin studio settings page, not here.
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import InstagramIcon from '@/components/ui/InstagramIcon'
import {
  InstagramCommentIcon,
  InstagramLikeIcon,
  InstagramMediaTypeBadge,
} from '@/components/home/instagramGridIcons'
import { contactInfo } from '@/lib/data/contact'
import { fetchLiveInstagramPosts } from '@/lib/data/fetchLiveInstagramPosts'
import {
  formatInstagramCount,
  type InstagramPost,
} from '@/lib/data/instagramPosts'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import Link from 'next/link'

// Section heading stays the same for loaded and soft-fail states.
const SECTION_EYEBROW = 'On Instagram'
const SECTION_TITLE = 'Latest from the studio'

// Hover overlay shows like and comment counts from the Graph API post payload.
function EngagementOverlay({ post }: { post: InstagramPost }) {
  return (
    <span className="instafeed-card__overlay" aria-hidden>
      <span className="instafeed-card__stat">
        <InstagramLikeIcon />
        {/* formatInstagramCount shortens large numbers for the compact overlay. */}
        <span>{formatInstagramCount(post.likeCount)}</span>
      </span>
      <span className="instafeed-card__stat">
        <InstagramCommentIcon />
        <span>{formatInstagramCount(post.commentsCount)}</span>
      </span>
    </span>
  )
}

/** External follow CTA. Placement variant is toggled with CSS (desktop header vs mobile above grid). */
function InstagramFollowCta({ placement }: { placement: 'desktop' | 'mobile' }) {
  return (
    <a
      href={contactInfo.instagramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`instafeed-follow-btn btn-pill btn-pill--secondary instafeed-follow-btn--${placement}`}
    >
      <InstagramIcon className="instafeed-follow-btn__icon" aria-hidden />
      <span>Follow on Instagram</span>
      <span className="instafeed-follow-btn__external" aria-hidden>
        ↗
      </span>
    </a>
  )
}

// Server component. fetchLiveInstagramPosts goes to Instagram Graph, then cards link out to permalinks.
// Soft-fail path keeps the home page up when the token or network fails.
export default async function InstagramFeed({ band }: { band: HomeBand }) {
  // Cap at four posts so the home grid stays compact.
  const result = await fetchLiveInstagramPosts(4)

  if (!result.ok) {
    // Soft fail. No throw. Visitor still sees the section chrome and escape links.
    return (
      <section {...homeSectionAttrs(band)}>
        <div className="container-page">
          <div className="instafeed-header">
            <div className="instafeed-header__row">
              <div className="instafeed-header__text">
                <p className="subheading">{SECTION_EYEBROW}</p>
                <h2 className="instafeed-header__title font-display">{SECTION_TITLE}</h2>
              </div>
            </div>
          </div>
          <div className="artwork-strip__notice browse-empty" role="alert">
            <p className="browse-empty__lede">
              We couldn&apos;t load Instagram posts. Try again in a moment.
            </p>
            <div className="browse-empty__actions">
              {/* contactInfo.instagramUrl comes from static studio contact data, not Graph. */}
              {contactInfo.instagramUrl ? (
                <a
                  href={contactInfo.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="browse-empty__action"
                >
                  Open Instagram
                </a>
              ) : null}
              <Link href="/contact" className="browse-empty__action">
                Contact Sandra
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  // posts are the display slice. mediaCount is the account total for the header meta line.
  const { posts, mediaCount } = result

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <div className="instafeed-header">
            {/* Eyebrow + title left, follow CTA top-right on the title line. */}
            <div className="instafeed-header__row">
              <div className="instafeed-header__text">
                <p className="subheading">{SECTION_EYEBROW}</p>
                <h2 className="instafeed-header__title font-display">{SECTION_TITLE}</h2>
              </div>
              <InstagramFollowCta placement="desktop" />
            </div>
            <p className="instafeed-header__meta">
              {/* posts.length is the home slice. mediaCount is the full account total from Graph. */}
              {posts.length} of {mediaCount} posts ·{' '}
              <a
                href={contactInfo.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="instafeed-header__handle"
              >
                {contactInfo.instagramHandle}
              </a>
            </p>
          </div>
        </ScrollReveal>

        {/* Mobile only: follow CTA sits directly above the post grid. */}
        <InstagramFollowCta placement="mobile" />

        <ul className="instafeed-grid">
          {posts.map((post, index) => (
            <li key={post.id}>
              {/* Staggered reveal so the grid does not pop in all at once. */}
              <ScrollReveal variant="scale" delay={index * 70}>
                {/* permalink is the Instagram deep link from the Graph payload. */}
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="instafeed-card"
                  aria-label={`Open this post on Instagram (${contactInfo.instagramHandle})`}
                >
                  <div className="instafeed-card__media">
                    {/* Thumbnail URL comes from Instagram media, with ImageWithFallback for broken assets. */}
                    <ImageWithFallback
                      src={post.image}
                      alt={post.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 639px) 50vw, (max-width: 1023px) 25vw, 20vw"
                    />
                    <EngagementOverlay post={post} />
                    {/* Badge only for carousel and video. Plain images stay clean. */}
                    <InstagramMediaTypeBadge type={post.type} />
                  </div>
                </a>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
