// Form placeholders: labels carry meaning; optional hints sit above the control.
// Do not use instructional "Enter …" placeholders on labeled text fields.
// Exceptions: header search (sr-only label needs a scoped visible cue), filter Search…,
// Select… empty states, and CadPrice soft amount hint after always-on CA$.
export const Placeholders = {
  // Nav combobox: scoped cue aligned with the sr-only label.
  headerSearch: 'Search shop, portfolio, pages…',
  // Filter sidebars only (panel context is already visible).
  search: 'Search…',

  // Amount only; CadPriceInput shows this muted after CA$ when empty.
  price: '1200.00',

  selectType: 'Select a type',
  selectEnvironment: 'Select an environment',
  selectMounting: 'Select a preference',
  selectShape: 'Select a shape',
  selectTimeline: 'Select a timeline',
  selectFulfillment: 'Select pickup or drop-off',
  selectCategory: 'Select a category',
  selectStatus: 'Select a status',
} as const
