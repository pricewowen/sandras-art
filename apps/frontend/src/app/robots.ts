import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/siteMetadata'

/**
 * robots.txt for crawlers.
 * Public marketing routes stay allow. Signed-in and API paths stay out of indexes.
 * /admin and /account are JWT gated. /api includes the Next download proxy.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // Keep desk, customer account, and same-origin API helpers out of search indexes.
      disallow: ['/admin/', '/account/', '/api/'],
    },
    // Points crawlers at the static public sitemap built by sitemap.ts.
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
