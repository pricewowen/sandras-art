// Short text-input placeholders. Labels stay visible; these never go to the API.
// Pattern: "Enter <thing>…" (typographic ellipsis). Keep Enter… copy under ~24 characters.
// Select strings may be slightly longer. Filter dim chips keep W / H / Ø. Taxonomy search keeps Search….
// Title (QuotedTitleInput) is masked as "" — do not rely on a native placeholder.
// Price (CadPriceInput) always shows CA$; use price as a soft amount hint after the prefix.
export const Placeholders = {
  firstName: 'Enter first name…',
  lastName: 'Enter last name…',
  email: 'Enter email…',
  phone: 'Enter phone…',
  password: 'Enter password…',
  currentPassword: 'Enter current password…',
  newPassword: 'Enter new password…',

  addressLine1: 'Enter street…',
  addressLine2: 'Enter unit…',

  search: 'Enter search…',
  studioSecret: 'Enter secret…',

  // Amount only; CadPriceInput shows this muted after CA$ when empty.
  price: '1200.00',

  width: 'Enter width…',
  height: 'Enter height…',
  diameter: 'Enter diameter…',

  description: 'Enter description…',
  notes: 'Enter notes…',
  message: 'Enter message…',
  inspiration: 'Enter inspiration…',
  constraints: 'Enter constraints…',
  projectVision: 'Enter vision…',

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
