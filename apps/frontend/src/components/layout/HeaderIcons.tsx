// SVG icon components used by the site header: search glyph, nav-link icons
// keyed by href, and the mobile menu/close/chevron glyphs.
// Presentational only. No auth or API. NavIcon maps siteNav hrefs to marks.
import type { ReactNode } from 'react'

import {
  ADMIN_ACCOUNT_SETTINGS_PATH,
  CUSTOMER_ACCOUNT_SETTINGS_PATH,
} from '@/lib/auth'

export function HeaderSearchGlyph() {
  // Magnifying-glass mark for the mobile search toggle button.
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

export function NavIcon({ href }: { href: string }) {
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
  // Shared 24px stroke wrapper so every nav glyph inherits header icon CSS.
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

/** Home house mark for the public site root link. */
function HomeIcon() {
  return (
    <HeaderIcon>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
      <path d="M10 20v-6h4v6" />
    </HeaderIcon>
  )
}

/** Pencil mark for the public commission request link. */
function CommissionIcon() {
  return (
    <HeaderIcon>
      <path d="M9.06 11.9 3 20l1.5.5.5 1.5 8.1-6.06" />
      <path d="M14.5 4.5a3.5 3.5 0 0 1 5 5L12 17l-4-1 1-4 5.5-7.5Z" />
    </HeaderIcon>
  )
}

/** Shopping bag mark for the public shop browse link. */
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

/** Four-tile grid mark for the public portfolio browse link. */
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

/** Package mark shared by admin and customer order desk links. */
function OrdersIcon() {
  return (
    <HeaderIcon>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.29 7 12 12l8.71-5" />
      <path d="M12 22V12" />
    </HeaderIcon>
  )
}

/** Info mark for the public about page link. */
function AboutIcon() {
  return (
    <HeaderIcon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6" />
      <path d="M12 7h.01" />
    </HeaderIcon>
  )
}

/** Envelope mark for the public contact page link. */
function ContactIcon() {
  return (
    <HeaderIcon>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </HeaderIcon>
  )
}

/** Quad tiles mark for the admin dashboard link. */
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

/** Person mark for account and sign-in controls in the header. */
export function UserIcon() {
  return (
    <HeaderIcon>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5.5 19.5c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6" />
    </HeaderIcon>
  )
}

/** People mark for the admin users desk link. */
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

/** Gear mark for account settings paths (admin and customer). */
function SettingsIcon() {
  return (
    <HeaderIcon>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </HeaderIcon>
  )
}

/** Sliders mark for studio settings (Instagram and AI key panels). */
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

/** Door-exit mark for sign-out buttons in the account menu and mobile drawer. */
export function SignOutIcon() {
  return (
    <HeaderIcon>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </HeaderIcon>
  )
}

/** Checklist mark shared by admin and customer commission desk links. */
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

export function ChevronIcon({ open }: { open: boolean }) {
  // Rotates open when the account menu expands. CSS class carries the transform.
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

/** Three-line mark for the mobile nav drawer open button. */
export function HamburgerMenuIcon() {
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

/** X mark for closing the mobile nav drawer or expanded search. */
export function CloseMenuIcon() {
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
