// Shared Next.js Metadata and Viewport helpers for public pages and artwork detail.
// Pages call publicPageMetadata. Artwork detail routes go through artworkDetailMetadata first.
import type { Metadata, Viewport } from 'next'

// Public site origin for absolute metadata URLs in production shares.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://sandraarmstrong.com'

// Brand name used in titles, Open Graph siteName, and author fields.
export const SITE_NAME = 'Sandra Armstrong'

// Default meta description when a page does not supply its own copy.
export const DEFAULT_DESCRIPTION =
  'Handmade wood mosaic wall panels, tabletops, and custom installs by Sandra Armstrong in Calgary, Alberta. Shop available work or request a commission.'

// Default share image. Brand wordmark is landscape (~2.7:1), close to OG 1.91:1.
export const DEFAULT_OG_IMAGE = {
  url: '/images/brand/logo-v2.png',
  width: 1571,
  height: 584,
  alt: 'Sandra Armstrong handmade wood mosaic art',
} as const

// Root layout viewport. themeColor follows the light and dark brand surfaces.
export const siteViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Match light/dark brand surfaces for browser chrome on mobile.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#000000' },
  ],
}

type PublicPageMetaInput = {
  // Document and social title fragment. Root layout still appends the brand template.
  title: string
  description: string
  // Path only, for example /shop or /about. Used for canonical and og:url.
  path: string
  // Open Graph type. Default website. About may pass profile.
  ogType?: 'website' | 'profile' | 'article'
  // Optional share image override such as an artwork cover from artwork-service.
  image?: { url: string; alt?: string; width?: number; height?: number }
  // When true, search engines should not index auth, checkout, or account pages.
  noIndex?: boolean
}

// Full public-page metadata for a live site share preview.
// Title template still applies from the root layout (%s | Sandra Armstrong).
export function publicPageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  image,
  noIndex = false,
}: PublicPageMetaInput): Metadata {
  // Ensure path always starts with a slash for canonical and og:url.
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  // Home keeps a bare slash. Other pages keep their path segment.
  const canonical = normalizedPath === '/' ? '/' : normalizedPath
  // Caller image wins. Otherwise the brand wordmark goes on the share card.
  const ogImage = image
    ? {
        url: image.url,
        alt: image.alt || title,
        ...(image.width != null ? { width: image.width } : {}),
        ...(image.height != null ? { height: image.height } : {}),
      }
    : { ...DEFAULT_OG_IMAGE }

  // Full title for social cards. Root template is for the document title only.
  const socialTitle =
    title === 'Home' ? SITE_NAME : `${title} | ${SITE_NAME}`

  // Private flows set noIndex so sign-in and account pages stay out of search.
  const robots = noIndex
    ? { index: false, follow: false, googleBot: { index: false, follow: false } }
    : { index: true, follow: true }

  return {
    title,
    description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: 'art',
    // Calgary wood mosaic keywords help public discovery pages.
    keywords: [
      'Sandra Armstrong',
      'wood mosaic',
      'Calgary art',
      'handmade wall art',
      'custom wood commission',
      'Alberta artist',
    ],
    alternates: {
      canonical,
    },
    robots,
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      siteName: SITE_NAME,
      // en_CA matches the studio location and CAD pricing.
      locale: 'en_CA',
      type: ogType,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [ogImage.url],
    },
    // Stop Safari from auto-linking phone and address snippets in body copy.
    formatDetection: {
      telephone: false,
      address: false,
      email: false,
    },
  }
}
