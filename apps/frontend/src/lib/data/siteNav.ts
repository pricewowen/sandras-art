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

/**
 * Admin Shop / Portfolio / Requests — used on /admin routes only.
 * Public pages use the customer nav, even when an admin is signed in.
 */
export const adminHeaderNavLinks = [
  { href: '/admin/shop', label: 'Shop' },
  { href: '/admin/portfolio', label: 'Portfolio' },
  { href: '/admin/commissions', label: 'Requests' },
] as const

export const footerExploreLinks = [
  ...mainNavLinks,
  { href: '/sign-in', label: 'Sign in' },
] as const

export const footerLegalLinks = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Use' },
] as const
