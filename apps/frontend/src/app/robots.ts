import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/siteMetadata'

/**
 * robots.txt for crawlers.
 * Public marketing routes stay allow. Signed-in and API paths stay out of indexes.
 * /admin and /account are JWT gated. /api includes the Next download proxy and BFF.
 * Served at /robots.txt by the App Router MetadataRoute convention.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Everything under SITE_URL is crawlable unless listed in disallow.
      allow: '/',
      // Keep desk, customer account, and same-origin API helpers out of search indexes.
      // /api covers /api/v1 BFF, /api/auth/*, and /api/download-image.
      disallow: ['/admin/', '/account/', '/api/'],
    },
    // Points crawlers at the static public sitemap built by sitemap.ts.
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
