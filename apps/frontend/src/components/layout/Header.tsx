'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { ADMIN_POST_LOGIN_PATH, CUSTOMER_POST_LOGIN_PATH, isAdminRole } from '@/lib/auth';
import { mainNavLinks } from '@/lib/data/siteNav';

const navLinks = mainNavLinks;

function isActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname.startsWith(href);
}

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="site-header" aria-label="Site header">
      <div className="container-page header-inner">
        <div className="header-bar md:hidden">
          <HeaderLogo />
          <div className="header-mobile-actions">
            <HeaderAuthActions onNavigate={() => setOpen(false)} />
            <button
              type="button"
              className="header-menu-btn"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((value) => !value)}
            >
              <span aria-hidden="true">{open ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobile-nav"
            className="header-mobile-nav md:hidden"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={isActive(pathname, link.href)}
                onNavigate={() => setOpen(false)}
              />
            ))}
            <HeaderAuthNavLinks onNavigate={() => setOpen(false)} />
          </nav>
        )}

        <div className="header-desktop hidden md:flex">
          <HeaderLogo />
          <nav className="header-main-nav" aria-label="Main navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                label={link.label}
                active={isActive(pathname, link.href)}
              />
            ))}
          </nav>
          <HeaderAuthActions className="header-desktop-sign-in" />
        </div>
      </div>
    </header>
  );
}

function NavLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  onNavigate?: () => void;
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
  );
}

function HeaderAuthNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { authenticated, role } = useAuth();

  if (!authenticated || !role) return null;

  if (isAdminRole(role)) {
    return (
      <NavLink
        href={ADMIN_POST_LOGIN_PATH}
        label="Commissions"
        active={pathname.startsWith('/admin')}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <NavLink
      href={CUSTOMER_POST_LOGIN_PATH}
      label="Account"
      active={pathname.startsWith('/account')}
      onNavigate={onNavigate}
    />
  );
}

function HeaderAuthActions({
  className = '',
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { authenticated, role, signOut } = useAuth();

  if (authenticated && role) {
    const accountHref = isAdminRole(role) ? ADMIN_POST_LOGIN_PATH : CUSTOMER_POST_LOGIN_PATH;
    const accountLabel = isAdminRole(role) ? 'Commissions' : 'Account';
    const accountActive = isAdminRole(role)
      ? pathname.startsWith('/admin')
      : pathname.startsWith('/account');

    return (
      <div className={`header-auth-actions ${className}`.trim()}>
        <Link
          href={accountHref}
          className="header-nav-link header-auth-link hidden md:inline-flex"
          aria-current={accountActive ? 'page' : undefined}
          onClick={onNavigate}
        >
          {accountLabel}
        </Link>
        <button
          type="button"
          className="header-sign-out-btn"
          onClick={() => {
            signOut();
            onNavigate?.();
            router.push('/');
          }}
        >
          Sign out
        </button>
      </div>
    );
  }

  return <SignInLink className={className} onClick={onNavigate} />;
}

function SignInLink({
  className = '',
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const active = pathname === '/sign-in';

  return (
    <Link
      href="/sign-in"
      className={`header-sign-in-link ${className}`.trim()}
      aria-label="Sign in"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
    >
      <SignInIcon />
      <span className="sr-only">Sign in</span>
    </Link>
  );
}

function SignInIcon() {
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
      className="header-sign-in-icon"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  );
}

function HeaderLogo() {
  const pathname = usePathname();
  const onHome = pathname === '/';

  return (
    <Link
      href="/"
      className="header-brand shrink-0"
      aria-label="Sandra Armstrong home"
      aria-current={onHome ? 'page' : undefined}
    >
      <Image
        src="/images/brand/logo.png"
        alt=""
        width={1442}
        height={521}
        className="header-logo"
        priority
        aria-hidden
      />
      <span className="sr-only">Sandra Armstrong</span>
    </Link>
  );
}
