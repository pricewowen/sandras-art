// Example-only placeholders (labels stay visible).
// Do not use Optional, field names, or instructions as placeholders.
// Values never go to the API. Forms replace them with real user input before submit.
export const Placeholders = {
  // Contact and account profile fields shown in sign-up, checkout, and settings.
  firstName: 'Jordan',
  lastName: 'Lee',
  email: 'you@example.com',
  phone: '(555) 123-4567',
  addressLine1: '123 Main Street',
  addressLine2: 'Unit 4',
  // Fulfillment notes on shop checkout and commission contact step.
  fulfillmentNotes: 'Buzzer code or preferred time',

  // Commission wizard text areas and dimension hints.
  pieceTypeOther: 'Bench, shelf, or custom furniture',
  // Maps to stylePreferences on the commission-service create body.
  inspiration: 'Contemporary, organic, calm living room',
  // Maps to colorPreferences on the commission-service create body.
  constraints: 'Walnut, maple, clear epoxy',
  commissionDescription: 'Living room wall piece with a quiet, natural feel',

  // Dimension example values shown in width, height, and diameter inputs.
  width: '24',
  height: '36',
  diameter: '48',

  // Admin artwork editor fields.
  // medium API field is the materials list on the form.
  medium: 'walnut, maple, epoxy',
  // CadPriceInput strips CA$ and posts the amount string to artwork-service.
  price: '1200.00',
  style: 'contemporary, organic, avant garde',
  artworkDescription:
    'Vertical wall panel with honey-toned tree rings flowing upward in warm amber and walnut tones.',

  // Admin offer / reply composer on commission detail before PATCH to commission-service.
  adminReplyAccept:
    'Happy to take this on for CA$2,449.99. Pay through your account to start.',
  adminReplyDecline:
    'Thank you for the inquiry. I am not able to take this on right now, but please reach out again for a future project.',

  // Site search input in the header typeahead.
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
