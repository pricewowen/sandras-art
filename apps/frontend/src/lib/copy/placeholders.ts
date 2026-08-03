// Format/example placeholders only (labels stay visible).
// Free-text message/description fields omit placeholders — use labels and hints instead.
// Name fields intentionally omit placeholders — visible labels are enough (NN/g, GOV.UK).
// Do not use Optional, field names, instructions, or persona names as placeholders.
// Values never go to the API. Forms replace them with real user input before submit.
export const Placeholders = {
  // Contact and account profile fields shown in sign-up, checkout, and settings.
  email: 'you@example.com',
  phone: '(555) 123-4567',
  addressLine1: '123 Main Street',
  addressLine2: 'Unit 4',

  // Dimension example values shown in width, height, and diameter inputs.
  width: '24',
  height: '36',
  diameter: '48',

  // CadPriceInput strips CA$ and posts the amount string to artwork-service.
  price: '1200.00',

  // Site search input in the header typeahead (visible prompt; label is sr-only).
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
