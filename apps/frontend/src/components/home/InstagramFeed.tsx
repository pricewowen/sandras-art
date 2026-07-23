import ImageWithFallback from '@/components/ui/ImageWithFallback'
import InstagramCarousel from '@/components/home/InstagramCarousel'
import InstagramVideo from '@/components/home/InstagramVideo'
import InstagramIcon from '@/components/ui/InstagramIcon'
import { contactInfo } from '@/lib/data/contact'
import { fetchLiveInstagramPosts } from '@/lib/data/fetchLiveInstagramPosts'
import type { InstagramPost } from '@/lib/data/instagramPosts'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import Link from 'next/link'

const SECTION_TITLE = 'From the studio'

// Pick the correct media renderer for each mapped Instagram post type
function InstagramPostMedia({ post }: { post: InstagramPost }) {
  if (post.type === 'carousel') {
    // Carousel albums from Instagram Graph API children fetch
    return <InstagramCarousel slides={post.slides} />
  }

  if (post.type === 'video') {
    // Reels and video posts use a muted autoplay loop
    return <InstagramVideo src={post.video} poster={post.poster} alt={post.alt} />
  }

  // Single image post from Graph media_url
  return (
    <ImageWithFallback
      src={post.image}
      alt={post.alt}
      fill
      className="object-cover"
      sizes="(max-width: 639px) 50vw, (max-width: 1023px) 50vw, 20vw"
    />
  )
}

function InstagramGlyph() {
  return <InstagramIcon className="instafeed-card__ig-icon" />
}

export default async function InstagramFeed({ band }: { band: HomeBand }) {
  // Server fetch from Instagram Graph API via fetchLiveInstagramPosts
  const result = await fetchLiveInstagramPosts()

  if (!result.ok) {
    // Soft fail when token is missing or Graph returns an error
    return (
      <section {...homeSectionAttrs(band)}>
        <div className="container-page">
          <div className="instafeed-header">
            <div className="instafeed-header__text">
              <h2 className="instafeed-header__title font-display">{SECTION_TITLE}</h2>
            </div>
          </div>
          <div className="artwork-strip__notice browse-empty" role="alert">
            <p className="browse-empty__lede">
              We couldn&apos;t load Instagram posts. Try again in a moment.
            </p>
            <div className="browse-empty__actions">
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

  const { posts } = result

  return (
    // Success path renders mapped InstagramPost cards in a grid
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <div className="instafeed-header">
            <div className="instafeed-header__text">
              <h2 className="instafeed-header__title font-display">{SECTION_TITLE}</h2>
              <p className="instafeed-header__meta">
                {posts.length} posts ·{' '}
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
            <a
              href={contactInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="instafeed-follow-btn btn-pill btn-pill--secondary"
            >
              <InstagramIcon className="instafeed-follow-btn__icon" aria-hidden />
              <span>Follow on Instagram</span>
              <span className="instafeed-follow-btn__external" aria-hidden>
                ↗
              </span>
            </a>
          </div>
        </ScrollReveal>

        <ul className="instafeed-grid">
          {posts.map((post, index) => (
            <li key={post.id}>
              <ScrollReveal variant="scale" delay={index * 70}>
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="instafeed-card"
                  aria-label={`Open this post on Instagram (${contactInfo.instagramHandle})`}
                >
                  <div className="instafeed-card__media media-hover">
                    <InstagramPostMedia post={post} />
                    <span className="instafeed-card__shade" aria-hidden="true" />
                    <span className="instafeed-card__footer">
                      <span className="instafeed-card__profile">
                        <ImageWithFallback
                          src="/images/brand/instagram-avatar.png"
                          alt=""
                          width={40}
                          height={40}
                          className="instafeed-card__avatar"
                          aria-hidden
                        />
                        <span className="instafeed-card__user">
                          <span className="instafeed-card__username">
                            {contactInfo.instagramHandle}
                          </span>
                          <span className="instafeed-card__time">{post.timeAgo}</span>
                        </span>
                      </span>
                      <InstagramGlyph />
                    </span>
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
