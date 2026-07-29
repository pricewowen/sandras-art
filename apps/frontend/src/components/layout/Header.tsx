'use client'

// Responsive site header with nav, search, account menu, and mobile drawer.
// JWT role from useAuth plus the current pathname decide public vs admin nav destinations.
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'

import { useAuthModal } from '@/components/auth/AuthModalContext'
import HeaderSearch from '@/components/layout/HeaderSearch'
import { useAuth } from '@/hooks/useAuth'
import {
  ADMIN_ACCOUNT_SETTINGS_PATH,
  ADMIN_POST_LOGIN_PATH,
  CUSTOMER_ACCOUNT_SETTINGS_PATH,
  isAdminRole,
  isSuperAdminRole,
} from '@/lib/auth'
import { acquireBodyScrollLock } from '@/lib/bodyScrollLock'
import {
  adminAccountMenuLinks,
  adminHeaderNavLinks,
  customerAccountMenuLinks,
  headerNavLinks,
  type AccountMenuLink,
  type HeaderNavLink,
} from '@/lib/data/siteNav'

// exact=true matches only the href itself, otherwise child paths count as active.
function isActive(pathname: string, href: string, exact = false) {
  if (exact || href === '/') return pathname === href
  return pathname === href || pathname.startsWith(`${href}/`)
}

// Admin desk routes live under /admin and swap the primary nav set.
function isAdminAppPath(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

// True when any account menu href matches the current pathname.
function isAccountMenuPath(pathname: string, links: readonly AccountMenuLink[]) {
  return links.some((link) => isActive(pathname, link.href, link.exact))
}

/** Admin desk nav on /admin paths. Everyone else gets public discovery links. */
function useHeaderNavLinks(): readonly HeaderNavLink[] {
  const pathname = usePathname()
  // role comes from the JWT decoded in useAuth after sign-in.
  const { authenticated, role } = useAuth()
  // Staff on an /admin route get desk links. Elsewhere they still see public browse links.
  if (authenticated && isAdminRole(role) && isAdminAppPath(pathname)) {
    return adminHeaderNavLinks
  }
  return headerNavLinks
}

/** Account menu links for the signed-in role, including desk or public escape hatches. */
function useAccountMenuLinks(): readonly AccountMenuLink[] {
  const pathname = usePathname()
  const { authenticated, role } = useAuth()
  // Signed-out visitors have no account menu. Sign in opens the auth modal instead.
  if (!authenticated || !role) return []
  if (isAdminRole(role)) {
    // Studio settings is SUPER_ADMIN only. Hide the link for regular ADMIN.
    const deskLinks = adminAccountMenuLinks.filter(
      (link) =>
        link.href !== '/admin/settings' || isSuperAdminRole(role),
    )
    // Desk and public site get opposite escape hatches in the Account menu.
    if (isAdminAppPath(pathname)) {
      return [
        { href: '/', label: 'View as customer', exact: true },
        ...deskLinks,
      ]
    }
    // From the public site, staff can jump back to ADMIN_POST_LOGIN_PATH (dashboard).
    return [
      { href: ADMIN_POST_LOGIN_PATH, label: 'Back to dashboard' },
      ...deskLinks,
    ]
  }
  // Customers get orders, commissions, and settings under /account from siteNav.
  return customerAccountMenuLinks
}

// Renders primary nav links with optional divider rows from siteNav config.
function NavLinkList({
  links,
  pathname,
  onNavigate,
}: {
  links: readonly HeaderNavLink[]
  pathname: string
  onNavigate?: () => void
}) {
  return (
    <>
      {links.map((link) => (
        <Fragment key={link.href}>
          {link.dividerBefore ? (
            <div className="header-nav-divider" aria-hidden="true" />
          ) : null}
          <NavLink
            href={link.href}
            label={link.label}
            active={isActive(pathname, link.href, link.exact)}
            onNavigate={onNavigate}
          />
        </Fragment>
      ))}
    </>
  )
}

export default function Header() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const [open, setOpen] = useState(false)
  // Mobile expandable search (Material pattern). The icon opens into a full-width field.
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  // Auth role plus /admin path swap public nav for admin catalog links.
  const navLinks = useHeaderNavLinks()

  // Close mobile menu and search when route or query string changes.
  useEffect(() => {
    setOpen(false)
    setMobileSearchOpen(false)
  }, [pathname, search])

  // Escape closes mobile search first, then the nav drawer.
  useEffect(() => {
    if (!open && !mobileSearchOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (mobileSearchOpen) {
        setMobileSearchOpen(false)
        return
      }
      setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, mobileSearchOpen])

  // Lock page scroll while the mobile nav drawer is open.
  useEffect(() => {
    if (!open) return
    return acquireBodyScrollLock()
  }, [open])

  // Opening search closes the nav drawer so only one mobile overlay is active.
  function openMobileSearch() {
    setOpen(false)
    setMobileSearchOpen(true)
  }

  function closeMobileSearch() {
    setMobileSearchOpen(false)
  }

  return (
    <header className="site-header" aria-label="Site header">
      <div className="container-page header-inner">
        <div
          className={`header-bar lg:hidden${mobileSearchOpen ? ' header-bar--search-open' : ''}`}
        >
          {mobileSearchOpen ? (
            <>
              {/* Expanded mobile search replaces logo and action buttons */}
              <button
                type="button"
                className="header-menu-btn header-search-dismiss"
                aria-label="Close search"
                onClick={closeMobileSearch}
              >
                <CloseMenuIcon />
              </button>
              <HeaderSearch
                id="header-search-mobile"
                className="header-search--mobile-bar header-search--mobile-expanded"
                autoFocus
                onNavigate={closeMobileSearch}
              />
            </>
          ) : (
            <>
              <HeaderLogo />
              <div className="header-mobile-actions">
                <button
                  type="button"
                  className="header-menu-btn header-search-toggle"
                  aria-label="Search"
                  aria-expanded={false}
                  aria-controls="header-search-mobile"
                  onClick={openMobileSearch}
                >
                  <HeaderSearchGlyph />
                </button>
                <HeaderAccountControl compact onNavigate={() => setOpen(false)} />
                <button
                  type="button"
                  className="header-menu-btn"
                  aria-expanded={open}
                  aria-controls="mobile-nav"
                  aria-label={open ? 'Close menu' : 'Open menu'}
                  onClick={() => setOpen((value) => !value)}
                >
                  {open ? <CloseMenuIcon /> : <HamburgerMenuIcon />}
                </button>
              </div>
            </>
          )}
        </div>

        {open && !mobileSearchOpen && (
          <nav
            id="mobile-nav"
            className="header-mobile-nav lg:hidden"
            aria-label="Main navigation"
          >
            {/* Primary links plus flat account section on small screens */}
            <NavLinkList
              links={navLinks}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
            <MobileAccountSection onNavigate={() => setOpen(false)} />
          </nav>
        )}

        <div className="header-desktop hidden lg:flex">
          <HeaderLogo />
          <HeaderSearch
            id="header-search-desktop"
            className="header-search--desktop"
          />
          <div className="header-desktop-end">
            <nav className="header-main-nav" aria-label="Main navigation">
              <NavLinkList links={navLinks} pathname={pathname} />
            </nav>
            <div className="header-nav-divider" aria-hidden="true" />
            <HeaderAccountControl />
          </div>
        </div>
      </div>
    </header>
  )
}

function HeaderSearchGlyph() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="header-menu-icon"
    >
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  )
}

function NavLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string
  label: string
  active: boolean
  onNavigate?: () => void
}) {
  // Icon plus label row used in desktop nav, mobile drawer, and account menu.
  return (
    <Link
      href={href}
      className="header-nav-link"
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
    >
      <NavIcon href={href} />
      <span>{label}</span>
    </Link>
  )
}

/** Mobile: account links after primary nav (flat section, not nested dropdown). */
function MobileAccountSection({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const router = useRouter()
  const { authenticated, role, signOut } = useAuth()
  const { isOpen, mode, open } = useAuthModal()
  const menuLinks = useAccountMenuLinks()
  const signInActive =
    (isOpen && (mode === 'sign-in' || mode === 'forgot-password')) ||
    pathname === '/sign-in' ||
    pathname === '/forgot-password'

  // Signed out mobile drawer shows a Sign in button that opens the auth modal.
  if (!authenticated || !role) {
    return (
      <>
        <div className="header-nav-divider" aria-hidden="true" />
        <button
          type="button"
          className="header-nav-link header-mobile-auth-link"
          aria-current={signInActive ? 'page' : undefined}
          onClick={() => {
            onNavigate?.()
            open('sign-in')
          }}
        >
          <UserIcon />
          <span>Sign in</span>
        </button>
      </>
    )
  }

  // Signed in mobile drawer lists account links then a Sign out control.
  return (
    <>
      <div className="header-nav-divider" aria-hidden="true" />
      {menuLinks.map((link) => (
        <NavLink
          key={link.href}
          href={link.href}
          label={link.label}
          active={isActive(pathname, link.href, link.exact)}
          onNavigate={onNavigate}
        />
      ))}
      <button
        type="button"
        className="header-nav-link header-mobile-sign-out"
        onClick={() => {
          signOut()
          onNavigate?.()
          // After sign out, always return to the public home page.
          router.push('/')
        }}
      >
        <SignOutIcon />
        <span>Sign out</span>
      </button>
    </>
  )
}

/** Person icon opens Sign in when signed out, or a compact Account menu when signed in. */
function HeaderAccountControl({
  compact = false,
  onNavigate,
}: {
  compact?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { authenticated, role, firstName, signOut } = useAuth()
  const { isOpen, mode, open } = useAuthModal()
  const menuLinks = useAccountMenuLinks()
  const [menuOpen, setMenuOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  // Prefer the profile first name from /auth/me. Fall back to Account until it loads.
  const accountLabel = firstName?.trim() || 'Account'
  const signInActive =
    (isOpen && (mode === 'sign-in' || mode === 'forgot-password')) ||
    pathname === '/sign-in' ||
    pathname === '/forgot-password'
  const accountActive = isAccountMenuPath(pathname, menuLinks)

  // Close the account dropdown after navigation.
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  // Outside click and Escape dismiss the signed in account menu.
  useEffect(() => {
    if (!menuOpen) return

    function onPointerDown(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  // Signed in path. compact hides the name and chevron on the mobile bar.
  if (authenticated && role) {
    return (
      <div
        className={`header-account-menu${compact ? ' header-account-menu--compact' : ''}`}
        ref={rootRef}
      >
        <button
          type="button"
          className={`header-account-control${compact ? ' header-account-control--compact' : ''}${
            accountActive || menuOpen ? ' header-account-control--active' : ''
          }`}
          aria-label="Account menu"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          aria-controls={menuId}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <UserIcon />
          {compact ? null : <span>{accountLabel}</span>}
          {compact ? null : <ChevronIcon open={menuOpen} />}
        </button>

        {menuOpen ? (
          <div
            id={menuId}
            className="header-account-menu__panel"
            role="menu"
            aria-label={accountLabel}
          >
            {menuLinks.map((link) => {
              const active = isActive(pathname, link.href, link.exact)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  role="menuitem"
                  className="header-account-menu__item"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setMenuOpen(false)
                    onNavigate?.()
                  }}
                >
                  <NavIcon href={link.href} />
                  <span>{link.label}</span>
                </Link>
              )
            })}
            <button
              type="button"
              role="menuitem"
              className="header-account-menu__item header-account-menu__item--button"
              onClick={() => {
                setMenuOpen(false)
                signOut()
                onNavigate?.()
                router.push('/')
              }}
            >
              <SignOutIcon />
              <span>Sign out</span>
            </button>
          </div>
        ) : null}
      </div>
    )
  }

  // Signed out compact control on the mobile header bar.
  if (compact) {
    return (
      <button
        type="button"
        className="header-account-control header-account-control--compact"
        aria-label="Sign in"
        aria-current={signInActive ? 'page' : undefined}
        onClick={() => {
          onNavigate?.()
          open('sign-in')
        }}
      >
        <UserIcon />
      </button>
    )
  }

  // Signed out desktop control opens the auth modal without a full page trip.
  return (
    <div className="header-auth-actions">
      <button
        type="button"
        className="header-account-control"
        aria-current={signInActive ? 'page' : undefined}
        onClick={() => {
          onNavigate?.()
          open('sign-in')
        }}
      >
        <UserIcon />
        <span>Sign in</span>
      </button>
    </div>
  )
}

function NavIcon({ href }: { href: string }) {
  // Small inline icons keyed by known nav hrefs from siteNav.
  switch (href) {
    case '/':
      return <HomeIcon />
    case '/commission':
      return <CommissionIcon />
    case '/shop':
      return <ShopIcon />
    case '/portfolio':
      return <PortfolioIcon />
    case '/about':
      return <AboutIcon />
    case '/contact':
      return <ContactIcon />
    case '/admin/dashboard':
      return <DashboardIcon />
    case '/admin/listings':
      return <AdminListingsIcon />
    case '/admin/works':
      return <AdminWorksIcon />
    case '/admin/orders':
    case '/account/orders':
      return <OrdersIcon />
    case '/admin/commissions':
    case '/account/commissions':
      return <RequestsIcon />
    case '/admin/users':
      return <UsersIcon />
    case '/admin/settings':
      return <StudioSettingsIcon />
    case ADMIN_ACCOUNT_SETTINGS_PATH:
    case CUSTOMER_ACCOUNT_SETTINGS_PATH:
      return <SettingsIcon />
    default:
      return null
  }
}

function HeaderIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="header-nav-icon"
    >
      {children}
    </svg>
  )
}

function HomeIcon() {
  return (
    <HeaderIcon>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M10 20v-6h4v6" />
    </HeaderIcon>
  )
}

function CommissionIcon() {
  return (
    <HeaderIcon>
      <path d="M9.06 11.9 3 20l1.5.5.5 1.5 8.1-6.06" />
      <path d="M14.5 4.5a3.5 3.5 0 0 1 5 5L12 17l-4-1 1-4 5.5-7.5Z" />
    </HeaderIcon>
  )
}

function ShopIcon() {
  return (
    <HeaderIcon>
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </HeaderIcon>
  )
}

/** Admin listings price-tag icon vs public shopping bag. */
function AdminListingsIcon() {
  return (
    <HeaderIcon>
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
      <circle cx="7.5" cy="7.5" r="1.5" />
    </HeaderIcon>
  )
}

function PortfolioIcon() {
  return (
    <HeaderIcon>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </HeaderIcon>
  )
}

/** Admin works stacked-images icon vs public grid browse. */
function AdminWorksIcon() {
  return (
    <HeaderIcon>
      <rect x="8" y="2" width="14" height="14" rx="2" />
      <path d="M4 6v14a2 2 0 0 0 2 2h14" />
      <circle cx="13" cy="7.5" r="1.5" />
      <path d="m22 13-3.5-3.5a1.75 1.75 0 0 0-2.5 0L10 15.5" />
    </HeaderIcon>
  )
}

function OrdersIcon() {
  return (
    <HeaderIcon>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.29 7 12 12l8.71-5" />
      <path d="M12 22V12" />
    </HeaderIcon>
  )
}

function AboutIcon() {
  return (
    <HeaderIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6" />
      <path d="M12 7h.01" />
    </HeaderIcon>
  )
}

function ContactIcon() {
  return (
    <HeaderIcon>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </HeaderIcon>
  )
}

function DashboardIcon() {
  return (
    <HeaderIcon>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </HeaderIcon>
  )
}

function UserIcon() {
  return (
    <HeaderIcon>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" />
    </HeaderIcon>
  )
}

function UsersIcon() {
  return (
    <HeaderIcon>
      <circle cx="9" cy="8" r="3" />
      <path d="M2.5 19.5c0-3 2.5-5 5.5-5" />
      <circle cx="16.5" cy="8.5" r="2.5" />
      <path d="M14 19.5c0-2.5 2-4.5 4.5-4.5.8 0 1.6.2 2.2.5" />
    </HeaderIcon>
  )
}

function SettingsIcon() {
  return (
    <HeaderIcon>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </HeaderIcon>
  )
}

function StudioSettingsIcon() {
  return (
    <HeaderIcon>
      <line x1="4" y1="21" x2="4" y2="14" />
      <line x1="4" y1="10" x2="4" y2="3" />
      <line x1="12" y1="21" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12" y2="3" />
      <line x1="20" y1="21" x2="20" y2="16" />
      <line x1="20" y1="12" x2="20" y2="3" />
      <line x1="1" y1="14" x2="7" y2="14" />
      <line x1="9" y1="8" x2="15" y2="8" />
      <line x1="17" y1="16" x2="23" y2="16" />
    </HeaderIcon>
  )
}

function SignOutIcon() {
  return (
    <HeaderIcon>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </HeaderIcon>
  )
}

function RequestsIcon() {
  return (
    <HeaderIcon>
      <path d="M8 6h13" />
      <path d="M8 12h13" />
      <path d="M8 18h13" />
      <path d="M3 6h.01" />
      <path d="M3 12h.01" />
      <path d="M3 18h.01" />
    </HeaderIcon>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`header-account-menu__chevron${open ? ' header-account-menu__chevron--open' : ''}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function HamburgerMenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="header-menu-icon"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function CloseMenuIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="header-menu-icon"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

function HeaderLogo() {
  const pathname = usePathname()
  const onHome = pathname === '/'

  // Favicon image with sr-only text for screen readers.
  return (
    <Link
      href="/"
      className="header-brand header-brand--favicon shrink-0"
      aria-label="Sandra Armstrong home"
      aria-current={onHome ? 'page' : undefined}
    >
      <Image
        src="/images/brand/favicon-v2.png"
        alt=""
        width={64}
        height={64}
        className="header-logo-favicon"
        aria-hidden
      />
      <span className="sr-only">Sandra Armstrong</span>
    </Link>
  )
}
