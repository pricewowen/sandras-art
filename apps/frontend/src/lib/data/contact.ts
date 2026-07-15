/**
 * Public studio contact. Optional fields stay unset until real values are known —
 * UI should hide those rows rather than invent phone / address.
 *
 * EXCEPTION: Instagram handle/URL stay set for the curated homepage feed in
 * `instagramPosts.ts` (local workshop media, not live API). Replace when a real
 * IG integration or verified handle is available.
 */
export const contactInfo = {
  email: 'hello@sandraarmstrong.com',
  phone: null as string | null,
  phoneDisplay: null as string | null,
  instagramUrl: 'https://instagram.com/sandraarmstrong',
  instagramHandle: '@sandraarmstrong',
  location: null as string | null,
  hours: null as string | null,
}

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
