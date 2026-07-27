import { contactInfo } from '@/lib/data/contact'

// Public site origin for absolute schema URLs. Falls back to the production host.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sandraarmstrong.com'

// contactInfo plus site URL become JSON-LD for the about page head.
// Crawlers read this script. No api.ts or auth hop here.
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Sandra Armstrong',
  jobTitle: 'Wood Mosaic Artist',
  description:
    'Calgary wood mosaic artist. Tree-ring wall panels, furniture inlays, and custom installs built by hand from salvaged hardwood.',
  // Absolute about URL so search engines can resolve the Person page.
  url: `${siteUrl}/about`,
  // Public contact email from lib/data/contact.
  email: contactInfo.email,
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Calgary',
    addressRegion: 'AB',
    addressCountry: 'CA',
  },
  // Topic tags that describe commission and shop work for rich results.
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
  // JSON.stringify keeps the object valid for application/ld+json.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
    />
  )
}
