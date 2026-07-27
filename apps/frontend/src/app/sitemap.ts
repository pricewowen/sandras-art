import { MetadataRoute } from 'next'

// Matches the fallback used by robots.ts, layout.tsx metadataBase, and AboutPersonSchema.
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sandraarmstrong.com'

/**
 * Static public sitemap.
 * Listing detail URLs are omitted so sold or archived pieces do not linger in search.
 * Auth, account, checkout, and guest access routes stay out of this list.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      // Marketing home at /.
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      // Portfolio catalog. Detail pages are not listed here.
      url: `${baseUrl}/portfolio`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      // Shop catalog. Purchase and detail URLs are not listed here.
      url: `${baseUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      // Public commission request form.
      url: `${baseUrl}/commission`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ]
}
