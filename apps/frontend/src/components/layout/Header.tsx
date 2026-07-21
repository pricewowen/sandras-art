'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Fragment, useEffect, useState, type ReactNode } from 'react'

import { useAuthModal } from '@/components/auth/AuthModalContext'
import HeaderSearch from '@/components/layout/HeaderSearch'
import { useAuth } from '@/hooks/useAuth'
import { ADMIN_POST_LOGIN_PATH, CUSTOMER_POST_LOGIN_PATH, isAdminRole, isSuperAdminRole } from '@/lib/auth'
import { adminHeaderNavLinks, headerNavLinks, superAdminHeaderNavLinks } from '@/lib/data/siteNav'

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

function isAdminAppPath(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/')
}

/** Admin Listings / Works then Requests / Orders when signed in on /admin*. */
function useHeaderNavLinks() {
  const pathname = usePathname()
  const { authenticated, role } = useAuth()
    if (authenticated && isAdminRole(role) && isAdminAppPath(pathname)) {
        return isSuperAdminRole(role)
            ? [...adminHeaderNavLinks, ...superAdminHeaderNavLinks]
            : adminHeaderNavLinks
    }
    return headerNavLinks
}

function NavLinkList({
  links,
  pathname,
  onNavigate,
}: {
  links: readonly { href: string; label: string; dividerBefore?: boolean }[]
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
            active={isActive(pathname, link.href)}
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
  // Mobile expandable search (Material pattern): icon → full-width field.
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  // Auth role plus /admin path swap public nav for admin catalog links.
  const navLinks = useHeaderNavLinks()

  useEffect(() => {
    setOpen(false)
    setMobileSearchOpen(false)
  }, [pathname, search])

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

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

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
            <NavLinkList
              links={navLinks}
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
            <HeaderAuthNavLinks onNavigate={() => setOpen(false)} />
            <HeaderMobileSignOut onNavigate={() => setOpen(false)} />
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

function HeaderAuthNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { authenticated, role } = useAuth()
  const { isOpen, mode, open } = useAuthModal()
  const signInActive = (isOpen && mode === 'sign-in') || pathname === '/sign-in'

  if (!authenticated || !role) {
    return (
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
    )
  }

  // Admin already has management links in main nav so skip the Account row here.
  if (isAdminRole(role)) return null

  return (
    <NavLink
      href={CUSTOMER_POST_LOGIN_PATH}
      label="Account"
      active={pathname.startsWith('/account')}
      onNavigate={onNavigate}
    />
  )
}

/** Person icon opens the auth modal when signed out or routes by role when signed in. */
function HeaderAccountControl({
  compact = false,
  onNavigate,
}: {
  compact?: boolean
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { authenticated, role, signOut } = useAuth()
  const { isOpen, mode, open } = useAuthModal()
  const signInActive = (isOpen && mode === 'sign-in') || pathname === '/sign-in'

  if (authenticated && role) {
    const isAdmin = isAdminRole(role)
    const accountHref = isAdmin ? ADMIN_POST_LOGIN_PATH : CUSTOMER_POST_LOGIN_PATH
    const accountLabel = isAdmin ? 'Admin' : 'Account'

    if (compact) {
      return (
        <Link
          href={accountHref}
          className="header-account-control header-account-control--compact"
          aria-label={accountLabel}
          onClick={onNavigate}
        >
          <UserIcon />
        </Link>
      )
    }

    return (
      <div className="header-auth-actions">
        <Link
          href={accountHref}
          className="header-account-control"
          aria-current={
            isAdmin
              ? isActive(pathname, ADMIN_POST_LOGIN_PATH)
                ? 'page'
                : undefined
              : pathname.startsWith('/account')
                ? 'page'
                : undefined
          }
          onClick={onNavigate}
        >
          <UserIcon />
          <span>{accountLabel}</span>
        </Link>
        <button
          type="button"
          className="header-account-control"
          onClick={() => {
            signOut()
            onNavigate?.()
            router.push('/')
          }}
        >
          <SignOutIcon />
          <span>Sign out</span>
        </button>
      </div>
    )
  }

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

function HeaderMobileSignOut({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter()
  const { authenticated, signOut } = useAuth()

  if (!authenticated) return null

  return (
    <button
      type="button"
      className="header-nav-link header-mobile-sign-out"
      onClick={() => {
        signOut()
        onNavigate?.()
        router.push('/')
      }}
    >
      <SignOutIcon />
      <span>Sign out</span>
    </button>
  )
}

function NavIcon({ href }: { href: string }) {
  switch (href) {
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
    case '/admin/listings':
      return <AdminListingsIcon />
    case '/admin/works':
      return <AdminWorksIcon />
    case '/admin/orders':
      return <OrdersIcon />
    case '/admin/commissions':
      return <RequestsIcon />
    case ADMIN_POST_LOGIN_PATH:
    case CUSTOMER_POST_LOGIN_PATH:
      return <UserIcon />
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

function UserIcon() {
  return (
    <HeaderIcon>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" />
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
