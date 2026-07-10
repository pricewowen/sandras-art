export const mainNavLinks = [
  { href: '/', label: 'Home' },
  { href: '/commission', label: 'Commission' },
  { href: '/shop', label: 'Shop' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

/** Header nav excludes Home (logo links home). */
export const headerNavLinks = mainNavLinks.filter((link) => link.href !== '/')

export const footerExploreLinks = [
  ...mainNavLinks,
  { href: '/sign-in', label: 'Sign in' },
] as const

export const footerLegalLinks = [
  { href: '/privacy', label: 'Privacy Policy' },
  { href: '/terms', label: 'Terms of Use' },
] as const
