import { contactInfo } from '@/lib/data/contact'

// Public site origin for absolute schema URLs. Falls back to the production host.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sandraarmstrong.com'

// contactInfo plus site URL become JSON-LD for the about page head.
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Sandra Armstrong',
  jobTitle: 'Wood Mosaic Artist',
  description:
    'Calgary wood mosaic artist. Tree-ring wall panels, furniture inlays, and custom installs built by hand from salvaged hardwood.',
  url: `${siteUrl}/about`,
  email: contactInfo.email,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Calgary',
    addressRegion: 'AB',
    addressCountry: 'CA',
  },
  knowsAbout: [
    'Wood mosaic art',
    'Custom wall panels',
    'Furniture inlays',
    'Sustainable woodworking',
    'Calgary art commissions',
  ],
  // sameAs is only added when an Instagram URL is configured.
  ...(contactInfo.instagramUrl ? { sameAs: [contactInfo.instagramUrl] } : {}),
}

/**
 * Injects schema.org Person JSON for SEO on the about route.
 * Rendered as a script tag so crawlers can read the structured data.
 */
export default function AboutPersonSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
    />
  )
}
