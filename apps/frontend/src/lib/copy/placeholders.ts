/**
 * Example-only placeholders (labels stay visible).
 * Do not use "Optional", field names, or instructions as placeholders.
 * Values never go to the API. Forms replace them with real user input before submit.
 */
export const Placeholders = {
  // Contact and account profile fields.
  firstName: 'Jordan',
  lastName: 'Lee',
  email: 'you@example.com',
  phone: '(555) 123-4567',
  addressLine1: '123 Main Street',
  addressLine2: 'Unit 4',
  fulfillmentNotes: 'Buzzer code or preferred time',

  // Commission wizard text areas and dimension hints.
  pieceTypeOther: 'Bench, shelf, or custom furniture',
  inspiration: 'Warm wood tones for a calm living room',
  constraints: 'Light maple with a soft clear epoxy river',
  commissionDescription: 'Living room wall piece with a quiet, natural feel',

  // Dimension example values shown in width, height, and diameter inputs.
  width: '24',
  height: '36',
  diameter: '48',

  // Admin artwork editor fields.
  medium: 'Wood mosaic',
  price: '1200.00',
  style: 'Abstract',
  artworkDescription: 'Maple, walnut, and clear epoxy finish',

  // Admin offer / reply composer on commission detail.
  adminReply: 'Happy to take this on for CA$2,449.99. Pay through your account to start.',

  // Site search input in the header.
  search: 'Search shop, portfolio, and pages',

  // Generic select placeholders when no value is chosen yet.
  selectType: 'Select a type',
  selectEnvironment: 'Select an environment',
  selectMounting: 'Select a preference',
  selectShape: 'Select a shape',
  selectTimeline: 'Select a timeline',
  selectFulfillment: 'Select pickup or drop-off',
  selectCategory: 'Select a category',
  selectStatus: 'Select a status',
} as const
