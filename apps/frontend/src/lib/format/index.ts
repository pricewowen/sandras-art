// Display formatters for prices, phones, dates, titles, and listed-at sort keys.
// Prefer @/lib/format so callers stay stable if files split further.
// No API hops here. Pure string and number helpers used by cards, forms, and desks.

/** Shop and portfolio card titles (medium-first on shop, formal title elsewhere). */
export * from './formatArtworkTitle'
/** CAD currency strings for price labels and admin offer fields. */
export * from './formatCadPrice'
/** Absolute created-at dates for desk rows and detail panes. */
export * from './formatCreatedDate'
/** Empty string → em dash for detail meta rows. */
export * from './displayOrDash'
/** Phone display mask and digit normalization for profile and checkout. */
export * from './formatPhoneNumber'
/** Generic price formatting when CAD helpers are not required. */
export * from './formatPrice'
/** Relative day labels such as Today or Yesterday on desk activity. */
export * from './formatRelativeDay'
/** Listed-at sort keys for catalog newest and oldest ordering. */
export * from './listedTime'
