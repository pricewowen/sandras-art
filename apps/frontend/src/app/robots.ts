import { MetadataRoute } from 'next'

// Matches the fallback used by sitemap.ts, layout.tsx metadataBase, and AboutPersonSchema.
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sandraarmstrong.com'

/**
 * robots.txt for crawlers.
 * Public marketing routes stay allow. Signed-in and API paths stay out of indexes.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Marketing pages, shop, portfolio, and legal routes may be crawled.
      allow: '/',
      // Account JWT areas, admin CMS, and Next API routes stay private.
      disallow: ['/admin/', '/account/', '/api/'],
    },
    // Absolute sitemap URL so crawlers resolve it against the public origin.
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
