import { contactInfo } from '@/lib/data/contact'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sandraarmstrong.com'

const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Sandra Armstrong',
  jobTitle: 'Wood Mosaic Artist',
  description:
    'Calgary-based wood mosaic artist creating bespoke wall panels, furniture inlays, and custom installations from tree-ring cross-sections.',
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
  sameAs: [contactInfo.instagramUrl],
}

export default function AboutPersonSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
    />
  )
}
