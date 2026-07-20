const mainNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/commission', label: 'Commission' },
  { href: '/shop', label: 'Shop' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

/** Header nav excludes Home (logo links home). */
export const headerNavLinks = mainNavLinks.filter((link) => link.href !== '/')

export type AdminHeaderNavLink = {
  href: string
  label: string
  /** Insert a vertical divider before this item (desktop) / rule (mobile). */
  dividerBefore?: boolean
}

/**
 * Admin header: Listings / Works, then Requests / Orders.
 * Page titles use Shop listings / Portfolio works.
 * Public pages use the customer nav, even when an admin is signed in.
 */
export const adminHeaderNavLinks: readonly AdminHeaderNavLink[] = [
  { href: '/admin/listings', label: 'Listings' },
  { href: '/admin/works', label: 'Works' },
  { href: '/admin/commissions', label: 'Requests', dividerBefore: true },
  { href: '/admin/orders', label: 'Orders' },
]

/** SUPER_ADMIN-only addition — appended to adminHeaderNavLinks when role is SUPER_ADMIN. */
export const superAdminHeaderNavLinks: readonly AdminHeaderNavLink[] = [
  { href: '/admin/users', label: 'Users', dividerBefore: true },
]

// Footer Explore adds Sign in which Header opens via the auth modal instead.
export const footerExploreLinks = [
  ...mainNavLinks,
  { href: '/sign-in', label: 'Sign in' },
] as const

export const footerLegalLinks = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Use' },
] as const
