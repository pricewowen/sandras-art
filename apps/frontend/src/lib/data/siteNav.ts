// Primary public routes used in footer explore links.
// Header keeps a shorter discovery set. Footer Explore reuses this fuller list.
const mainNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/commission', label: 'Commission' },
  { href: '/shop', label: 'Shop' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

// One primary header link, optionally with a divider or exact active match.
export type HeaderNavLink = {
  href: string
  label: string
  // Insert a vertical divider before this item (desktop) / rule (mobile).
  dividerBefore?: boolean
  // Exact pathname match only when true. Otherwise prefix match highlights nested routes.
  exact?: boolean
}

// Guest + customer primary header (discovery only).
// Logo = Home. Keep about 5 to 7 items. Utilities live in Account (industry pattern).
export const headerNavLinks: readonly HeaderNavLink[] = [
  { href: '/commission', label: 'Commission' },
  { href: '/shop', label: 'Shop' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

// One item in the Account dropdown for customers or admins.
export type AccountMenuLink = {
  href: string
  label: string
  // Exact pathname match only (avoid /account lighting up on /account/orders).
  exact?: boolean
}

// Customer Account menu. My activity plus settings, not primary nav.
export const customerAccountMenuLinks: readonly AccountMenuLink[] = [
  // Soft-fail commission and order lists load under these account routes.
  { href: '/account/commissions', label: 'Requests' },
  { href: '/account/orders', label: 'Orders' },
  // exact so nested account routes do not keep settings highlighted.
  { href: '/account', label: 'Account settings', exact: true },
]

// Admin Account menu on the desk. Studio settings is filtered to SUPER_ADMIN in Header.
export const adminAccountMenuLinks: readonly AccountMenuLink[] = [
  // Studio settings holds AI and Instagram. Account settings is the signed-in staff profile.
  { href: '/admin/settings', label: 'Studio settings', exact: true },
  { href: '/admin/account', label: 'Account settings', exact: true },
]

export type AdminHeaderNavLink = HeaderNavLink

// Admin desk primary. Hub plus day-to-day CMS and inbox management.
// Public pages still use headerNavLinks when an admin is browsing the site.
export const adminHeaderNavLinks: readonly AdminHeaderNavLink[] = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  // Listings is shop catalog. Works is portfolio catalog.
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/works', label: 'Works' },
  { href: '/admin/commissions', label: 'Requests' },
  { href: '/admin/orders', label: 'Orders' },
  // Customer and staff directory. Same management class as requests and orders.
  { href: '/admin/users', label: 'Users' },
]

// Footer Explore adds Sign in which Header opens via the auth modal instead.
export const footerExploreLinks = [
  ...mainNavLinks,
  { href: '/sign-in', label: 'Sign in' },
] as const

// Legal links shown in the site footer. Pages are static marketing content.
export const footerLegalLinks = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Use' },
] as const
