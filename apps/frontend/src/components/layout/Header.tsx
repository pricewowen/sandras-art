'use client'

// Responsive site header with nav, search, account menu, and mobile drawer.
// JWT role from useAuth plus the current pathname decide public vs admin nav destinations.
// HeaderSearch live preview goes through useSiteSearch then searchArtworks on the BFF.
import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'

import {
  CloseMenuIcon,
  HamburgerMenuIcon,
  HeaderSearchGlyph,
} from '@/components/layout/HeaderIcons'
import {
  HeaderAccountControl,
  HeaderLogo,
  MobileAccountSection,
  NavLinkList,
  useHeaderNavLinks,
} from '@/components/layout/HeaderNav'
import HeaderSearch from '@/components/layout/HeaderSearch'
import { acquireBodyScrollLock } from '@/lib/ui'

export default function Header() {
  const pathname = usePathname()
  // searchParams drive close-on-navigate when browse ?q= or filters change under the same path.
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
              {/* Expanded mobile search replaces logo and action buttons. */}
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
            {/* Primary links plus flat account section on small screens. */}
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
