import { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/siteMetadata'

/**
 * Static public sitemap.
 * Listing detail URLs are omitted so sold or archived pieces do not linger in search.
 * Auth, account, checkout, and guest access routes stay out of this list.
 * No artwork-service call here. Catalog detail SEO is handled per detail page metadata.
 * Served at /sitemap.xml by the App Router MetadataRoute convention.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // SITE_URL comes from lib/seo/siteMetadata and matches metadataBase in root layout.
  const baseUrl = SITE_URL
  return [
    // Highest priority: marketing home.
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    // Catalog entry points. Detail pages are intentionally omitted above.
    {
      url: `${baseUrl}/portfolio`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    // Form and studio story pages.
    {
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
    // Legal pages change rarely. Sign-up and commission forms link here.
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
}
