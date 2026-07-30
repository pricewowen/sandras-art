/**
 * Public studio contact used by the footer and contact page.
 * Phone/address/hours are placeholders until Sandra confirms public studio details.
 * Empty strings hide that block in the footer and contact page.
 */
export const contactInfo = {
  // mailto target for the contact page and footer.
  email: 'hello@sandraarmstrong.com',
  // tel: href value. Keep digits-friendly for dialer links.
  phone: '+15551234567',
  // Human-readable phone shown next to the tel link.
  phoneDisplay: '(555) 123-4567',
  // Profile URL used by footer and contact Instagram CTA.
  instagramUrl: 'https://instagram.com/sandraarmstrong_art',
  // Handle label shown beside the Instagram link.
  instagramHandle: '@sandraarmstrong_art',
  // Studio address string for the contact page and footer.
  location: '1428 9 Ave SE, Calgary, AB T2G 0T7',
  // Public hours copy. Clear the string to hide the hours row.
  hours: 'Mon to Fri, 10 AM to 5 PM. By appointment.',
}

// True when both the tel link and display label are present.
export function hasContactPhone(): boolean {
  return Boolean(contactInfo.phone?.trim() && contactInfo.phoneDisplay?.trim())
}

// True when both the profile URL and handle are present.
export function hasContactInstagram(): boolean {
  return Boolean(contactInfo.instagramUrl?.trim() && contactInfo.instagramHandle?.trim())
}

// True when a studio address string is present.
export function hasContactLocation(): boolean {
  return Boolean(contactInfo.location?.trim())
}

// True when studio hours copy is present.
export function hasContactHours(): boolean {
  return Boolean(contactInfo.hours?.trim())
}
