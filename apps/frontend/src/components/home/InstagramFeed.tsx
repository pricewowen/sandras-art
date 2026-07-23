import ImageWithFallback from '@/components/ui/ImageWithFallback'
import InstagramCarousel from '@/components/home/InstagramCarousel'
import InstagramVideo from '@/components/home/InstagramVideo'
import InstagramIcon from '@/components/ui/InstagramIcon'
import { contactInfo } from '@/lib/data/contact'
import { instagramPosts as fallbackPosts } from '@/lib/data/instagramPosts'
import { fetchLiveInstagramPosts } from '@/lib/data/fetchLiveInstagramPosts'
import type { HomeBand } from '@/components/home/homeBand'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'

function InstagramGlyph() {
  return <InstagramIcon className="instafeed-card__ig-icon" />
}

function InstagramPostMedia({ post }: { post: (typeof instagramPosts)[number] }) {
  if (post.type === 'carousel') {
    return <InstagramCarousel slides={post.slides} />
  }

  if (post.type === 'video') {
    return <InstagramVideo src={post.video} poster={post.poster} alt={post.alt} />
  }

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

export default async function InstagramFeed({ band }: { band: HomeBand }) {
  const livePosts = await fetchLiveInstagramPosts()
  const instagramPosts = livePosts ?? fallbackPosts

  // Empty array = hide section. Curated posts are an intentional exception (see instagramPosts.ts).
  if (instagramPosts.length === 0) {
    return null
  }

  return (
    <section {...homeSectionAttrs(band)}>
      <div className="container-page">
        <ScrollReveal variant="fade-up">
          <div className="instafeed-header">
            <div className="instafeed-header__text">
              <h2 className="instafeed-header__title font-display">From the studio</h2>
              <p className="instafeed-header__meta">
                {instagramPosts.length} posts ·{' '}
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
          {instagramPosts.map((post, index) => (
            <li key={post.id}>
              <ScrollReveal variant="scale" delay={index * 70}>
                <a
                  href={contactInfo.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="instafeed-card"
                  aria-label={`Open ${contactInfo.instagramHandle} on Instagram`}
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
                          <span className="instafeed-card__username">{contactInfo.instagramHandle}</span>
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
