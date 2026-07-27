import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/siteMetadata'

/**
 * robots.txt for crawlers.
 * Public marketing routes stay allow. Signed-in and API paths stay out of indexes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/account/', '/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
