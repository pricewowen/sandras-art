/**
 * Field limits matching DB columns / API `@Size` across services.
 * Keep UI maxLength and client validation in sync with these constants.
 * Client validators use these caps as the gate before mapper and API calls.
 */
export const FieldLimits = {
  /** Person given / family name. FE = API = DB. */
  name: 100,
  /** RFC 5321 practical max for email mailbox. */
  email: 254,
  /** Storage headroom for phone (display mask is phoneDisplay). */
  phone: 20,
  /** North American display mask `(403) 555-1122`. */
  phoneDisplay: 14,
  // Commission piece type select and free-text other value.
  // pieceType is the select slug. pieceTypeOther is the free-text overflow.
  pieceType: 100,
  pieceTypeOther: 80,
  // Legacy combined dimensions string on older records.
  // New forms use structured dimPart fields instead.
  dimensions: 100,
  /** Shared width/height/diameter digit string. Commission + artwork. */
  dimPart: 10,
  // Timeline select value and budget range display string.
  timeline: 100,
  budgetRange: 50,
  /** Long text. FE = API = DB VARCHAR(2000). */
  textLong: 2000,
  /** Commission description minimum. */
  descriptionMin: 20,
  /** Street address line (pickup / drop-off forms). */
  addressLine: 200,
  /** Optional fulfillment notes (buzzer, unit, window, preferred time). */
  fulfillmentNotes: 500,
  // Artwork catalog metadata columns.
  // Keep each cap aligned with artwork-service Flyway column widths.
  artworkTitle: 150,
  artworkMedium: 100,
  artworkCategory: 100,
  artworkStyle: 100,
  artworkStatus: 20,
  artworkListingType: 20,
  artworkShopStatus: 20,
  artworkShape: 20,
  artworkDimUnit: 10,
  /** NIST / bcrypt plaintext password bounds. */
  // passwordMin drives sign-up checklist. passwordMax mirrors auth-service @Size.
  passwordMin: 8,
  passwordMax: 72,
  // Max image attachments per commission or artwork record.
  // Commission wizard may choose a lower per-form cap on top of this.
  attachments: 5,
  /** Shared image upload constraints (commission + artwork). */
  // 10 MB matches the soft limit enforced before multipart upload.
  imageMaxBytes: 10 * 1024 * 1024,
  // Minimum and maximum pixel boxes. Orientation may swap width and height.
  // Matches artwork-service image constraints used at upload time.
  imageMinWidth: 800,
  imageMinHeight: 600,
  imageMaxWidth: 1920,
  imageMaxHeight: 1080,
} as const
