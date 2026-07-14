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
 * Replaces public shop/explore links while an admin is signed in.
 * Keep labels short for the header.
 */
export const adminHeaderNavLinks = [
  { href: '/admin/artworks', label: 'Collection' },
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
