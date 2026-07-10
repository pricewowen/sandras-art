'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import HeaderSearch from '@/components/layout/HeaderSearch'
import { useAuth } from '@/hooks/useAuth'
import { ADMIN_POST_LOGIN_PATH, CUSTOMER_POST_LOGIN_PATH, isAdminRole } from '@/lib/auth'
import { headerNavLinks } from '@/lib/data/siteNav'

const navLinks = headerNavLinks

function isActive(pathname: string, search: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function Header() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname, search])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="site-header" aria-label="Site header">
      <div className="container-page header-inner">
        <div className="header-bar lg:hidden">
          <HeaderLogo variant="favicon" />
          <HeaderSearch
            id="header-search-mobile"
            className="header-search--mobile-bar"
          />
          <div className="header-mobile-actions">
            <HeaderUserButton onNavigate={() => setOpen(false)} />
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
        </div>

        {open && (
          <nav
            id="mobile-nav"
            className="header-mobile-nav lg:hidden"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={isActive(pathname, search, link.href)}
                onNavigate={() => setOpen(false)}
              />
            ))}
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
              {navLinks.map((link) => (
                <NavLink
                  key={link.href}
                  href={link.href}
                  label={link.label}
                  active={isActive(pathname, search, link.href)}
                />
              ))}
            </nav>
            <HeaderAuthActions />
          </div>
        </div>
      </div>
    </header>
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
      {label}
    </Link>
  )
}

function HeaderAuthNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { authenticated, role } = useAuth()

  if (!authenticated || !role) return null

  if (isAdminRole(role)) {
    return (
      <NavLink
        href={ADMIN_POST_LOGIN_PATH}
        label="Admin"
        active={pathname.startsWith('/admin')}
        onNavigate={onNavigate}
      />
    )
  }

  return (
    <NavLink
      href={CUSTOMER_POST_LOGIN_PATH}
      label="Account"
      active={pathname.startsWith('/account')}
      onNavigate={onNavigate}
    />
  )
}

function HeaderAuthActions({
  className = '',
  onNavigate,
}: {
  className?: string
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { authenticated, role, signOut } = useAuth()

  if (authenticated && role) {
    const accountHref = isAdminRole(role) ? ADMIN_POST_LOGIN_PATH : CUSTOMER_POST_LOGIN_PATH
    const accountLabel = isAdminRole(role) ? 'Admin' : 'Account'

    return (
      <div className={`header-auth-actions ${className}`.trim()}>
        <Link
          href={accountHref}
          className="btn-pill btn-pill--light"
          onClick={onNavigate}
        >
          {accountLabel}
        </Link>
        <button
          type="button"
          className="btn-pill btn-pill--light"
          onClick={() => {
            signOut()
            onNavigate?.()
            router.push('/')
          }}
        >
          Sign out
        </button>
      </div>
    )
  }

  return (
    <div className={`header-auth-actions ${className}`.trim()}>
      <Link
        href="/sign-in"
        className="btn-pill btn-pill--light"
        aria-current={pathname === '/sign-in' ? 'page' : undefined}
        onClick={onNavigate}
      >
        Log in
      </Link>
      <Link
        href="/sign-in"
        className="btn-pill btn-pill--light"
        onClick={onNavigate}
      >
        Sign up
      </Link>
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
      Sign out
    </button>
  )
}

function HeaderUserButton({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { authenticated, role } = useAuth()

  const href =
    authenticated && role
      ? isAdminRole(role)
        ? ADMIN_POST_LOGIN_PATH
        : CUSTOMER_POST_LOGIN_PATH
      : '/sign-in'
  const label =
    authenticated && role ? (isAdminRole(role) ? 'Admin' : 'Account') : 'Log in'

  return (
    <Link
      href={href}
      className="header-sign-in-link"
      aria-label={label}
      aria-current={!authenticated && pathname === '/sign-in' ? 'page' : undefined}
      onClick={onNavigate}
    >
      <UserIcon />
    </Link>
  )
}

function UserIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="header-sign-in-icon"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" />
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

function HeaderLogo({ variant = 'mark' }: { variant?: 'mark' | 'favicon' }) {
  const pathname = usePathname()
  const onHome = pathname === '/'
  const isFavicon = variant === 'favicon'

  return (
    <Link
      href="/"
      className={`header-brand shrink-0${isFavicon ? ' header-brand--favicon' : ''}`}
      aria-label="Sandra Armstrong home"
      aria-current={onHome ? 'page' : undefined}
    >
      <Image
        src={isFavicon ? '/images/brand/favicon.png' : '/images/brand/logo.png'}
        alt=""
        width={isFavicon ? 64 : 1442}
        height={isFavicon ? 64 : 521}
        className={isFavicon ? 'header-logo-favicon' : 'header-logo-mark'}
        priority
        aria-hidden
      />
      <span className="sr-only">Sandra Armstrong</span>
    </Link>
  )
}
