import type { Metadata, Viewport } from 'next'

/** Public site origin for absolute metadata URLs. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://sandraarmstrong.com'

export const SITE_NAME = 'Sandra Armstrong'

export const DEFAULT_DESCRIPTION =
  'Handmade wood mosaic wall panels, tabletops, and custom installs by Sandra Armstrong in Calgary, Alberta. Shop available work or request a commission.'

/** Default share image. Brand wordmark is landscape (~2.7:1), close to OG 1.91:1. */
export const DEFAULT_OG_IMAGE = {
  url: '/images/brand/logo-v2.png',
  width: 1571,
  height: 584,
  alt: 'Sandra Armstrong handmade wood mosaic art',
} as const

export const siteViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Match light/dark brand surfaces for browser chrome on mobile.
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0c0a09' },
  ],
}

type PublicPageMetaInput = {
  title: string
  description: string
  /** Path only, e.g. `/shop` or `/about`. Used for canonical + og:url. */
  path: string
  /** Open Graph type. Default website. About may pass profile. */
  ogType?: 'website' | 'profile' | 'article'
  /** Optional share image override (artwork cover, etc.). */
  image?: { url: string; alt?: string; width?: number; height?: number }
  /** When true, search engines should not index (auth, checkout, account). */
  noIndex?: boolean
}

/**
 * Full public-page metadata for a live site share preview.
 * Title template still applies from the root layout (%s | Sandra Armstrong).
 */
export function publicPageMetadata({
  title,
  description,
  path,
  ogType = 'website',
  image,
  noIndex = false,
}: PublicPageMetaInput): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const canonical = normalizedPath === '/' ? '/' : normalizedPath
  const ogImage = image
    ? {
        url: image.url,
        alt: image.alt || title,
        ...(image.width != null ? { width: image.width } : {}),
        ...(image.height != null ? { height: image.height } : {}),
      }
    : { ...DEFAULT_OG_IMAGE }

  // Full title for social cards (root template is for the document title only).
  const socialTitle =
    title === 'Home' ? SITE_NAME : `${title} | ${SITE_NAME}`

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
    formatDetection: {
      telephone: false,
      address: false,
      email: false,
    },
  }
}
