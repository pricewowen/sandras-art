/**
 * Public studio contact.
 *
 * Instagram handle/URL stay set for the curated homepage feed in
 * `instagramPosts.ts` (local workshop media, not live API). Replace when a real
 * IG integration or verified handle is available.
 */
export const contactInfo = {
  email: 'hello@sandraarmstrong.com',
  phone: '+14035551234',
  phoneDisplay: '(403) 555-1234',
  instagramUrl: 'https://instagram.com/sandraarmstrong_art',
  instagramHandle: '@sandraarmstrong_art',
  location: '1428 9 Ave SE, Calgary, AB T2G 0T7',
  hours: 'Mon to Fri, 10 AM to 5 PM. By appointment.',
}

// Empty strings hide phone, Instagram, location, or hours in footer and contact.
export function hasContactPhone(): boolean {
  return Boolean(contactInfo.phone?.trim() && contactInfo.phoneDisplay?.trim())
}

export function hasContactInstagram(): boolean {
  return Boolean(contactInfo.instagramUrl?.trim() && contactInfo.instagramHandle?.trim())
}

export function hasContactLocation(): boolean {
  return Boolean(contactInfo.location?.trim())
}

export function hasContactHours(): boolean {
  return Boolean(contactInfo.hours?.trim())
}
