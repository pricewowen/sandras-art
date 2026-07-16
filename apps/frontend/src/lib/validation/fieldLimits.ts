/**
 * Field limits matching DB columns / API `@Size` across services.
 * Keep UI maxLength and client validation in sync with these constants.
 */
// Shared caps so forms and validators never drift from service column sizes.
export const FieldLimits = {
  /** Person given / family name (commission + order). */
  name: 50,
  /** RFC 5321 practical max for email mailbox. */
  email: 254,
  /** Storage / display mask `(403) 555-1122` (14 chars). */
  phone: 20,
  /** North American display mask `(403) 555-1122`. */
  phoneDisplay: 14,
  /** City alone (province is its own column). */
  city: 100,
  cityInput: 50,
  province: 100,
  pieceType: 100,
  pieceTypeOther: 80,
  dimensions: 100,
  dimNumber: 6,
  timeline: 100,
  budgetRange: 50,
  /** TEXT fields capped in the API. */
  textLong: 2000,
  shippingAddress: 500,
  artworkTitle: 150,
  artworkMedium: 100,
  artworkCategory: 100,
  artworkStyle: 100,
  artworkStatus: 20,
  artworkListingType: 20,
  artworkShopStatus: 20,
  artworkShape: 20,
  artworkDimUnit: 10,
  artworkDimPart: 40,
  /** Bcrypt input limit. */
  passwordMin: 8,
  passwordMax: 72,
  attachments: 5,
} as const
