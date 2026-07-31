// Header nav link config, active-path helpers, the account menu/mobile
// account section, and the brand logo link.
// Role comes from useAuth (JWT via /api/auth/session). Link lists come from siteNav.
// Sign out calls useAuth.signOut which clears the HttpOnly cookie through /api/auth/logout.
import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Fragment, useEffect, useId, useRef, useState } from 'react'

import { useAuthModal } from '@/components/auth/AuthModalContext'
import {
  ChevronIcon,
  NavIcon,
  SignOutIcon,
  UserIcon,
} from '@/components/layout/HeaderIcons'
import { useAuth } from '@/hooks/useAuth'
import {
  ADMIN_POST_LOGIN_PATH,
  isAdminRole,
  isSuperAdminRole,
  POST_LOGOUT_PATH,
} from '@/lib/auth'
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
export function useHeaderNavLinks(): readonly HeaderNavLink[] {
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
export function NavLinkList({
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
export function MobileAccountSection({ onNavigate }: { onNavigate?: () => void }) {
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
          router.replace(POST_LOGOUT_PATH)
        }}
      >
        <SignOutIcon />
        <span>Sign out</span>
      </button>
    </>
  )
}

/** Person icon opens Sign in when signed out, or a compact Account menu when signed in. */
export function HeaderAccountControl({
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
                // After sign out, always return to the public home page.
                router.replace(POST_LOGOUT_PATH)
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

export function HeaderLogo() {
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
