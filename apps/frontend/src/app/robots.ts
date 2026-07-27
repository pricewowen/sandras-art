import { MetadataRoute } from 'next'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://sandras-art-dev-frontend-f6cydma5gagubgbf.canadacentral-01.azurewebsites.net'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/account/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
