'use client'

// Site footer with explore links, studio contact, theme toggle, and legal bar.
// Contact values come from lib/data/contact helpers (env-backed). No gateway call.
// Sign-in explore link opens AuthModal instead of navigating to /sign-in.
// ThemeToggle here pairs with ThemeScript in root <head> for before-paint theme.
import Image from 'next/image'
import Link from 'next/link'
import ThemeToggle from '@/components/theme/ThemeToggle'
import { useAuthModal } from '@/components/auth/AuthModalContext'
import InstagramIcon from '@/components/ui/InstagramIcon'
import {
  contactInfo,
  hasContactHours,
  hasContactInstagram,
  hasContactLocation,
  hasContactPhone,
} from '@/lib/data/contact'
import { footerExploreLinks, footerLegalLinks } from '@/lib/data/siteNav'

function FooterExploreLink({ href, label }: { href: string; label: string }) {
  const { open } = useAuthModal()

  // Sign-in stays a button so the auth modal opens instead of navigating away.
  if (href === '/sign-in') {
    return (
      <button type="button" className="site-footer__link" onClick={() => open('sign-in')}>
        {label}
      </button>
    )
  }

  // All other explore hrefs are plain Next Links from footerExploreLinks.
  return (
    <Link href={href} className="site-footer__link">
      {label}
    </Link>
  )
}

/** Site-wide footer mounted from the root layout under every page. */
export default function Footer() {
  // Copyright year refreshes each calendar year without a deploy.
  const year = new Date().getFullYear()
  // Optional contact rows hide when env-backed contact data is empty.
  const showPhone = hasContactPhone()
  const showLocation = hasContactLocation()
  const showHours = hasContactHours()
  const showInstagram = hasContactInstagram()

  return (
    <footer className="site-footer mt-auto">
      <div className="site-footer__main">
        <div className="container-page site-footer__grid">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__logo-link" aria-label="Sandra Armstrong home">
              <Image
                src="/images/brand/logo-v2.png"
                alt=""
                width={1442}
                height={521}
                className="site-footer__logo"
                aria-hidden
              />
              <span className="sr-only">Sandra Armstrong</span>
            </Link>
            <p className="site-footer__tagline font-display">Handcrafted wood mosaic art</p>
            <p className="site-footer__bio">
              Wood mosaic wall panels, inlays, and installations made in
              Calgary, Alberta.
            </p>
          </div>

          <nav className="site-footer__column" aria-label="Footer navigation">
            <h2 className="site-footer__heading">Explore</h2>
            <ul className="site-footer__links">
              {footerExploreLinks.map((link) => (
                <li key={link.href}>
                  <FooterExploreLink href={link.href} label={link.label} />
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__column">
            <h2 className="site-footer__heading">Studio</h2>
            <ul className="site-footer__contact">
              <li>
                <span className="site-footer__contact-label">Email</span>
                <a href={`mailto:${contactInfo.email}`} className="site-footer__link">
                  {contactInfo.email}
                </a>
              </li>
              {showPhone ? (
                <li>
                  <span className="site-footer__contact-label">Phone</span>
                  <a href={`tel:${contactInfo.phone}`} className="site-footer__link">
                    {contactInfo.phoneDisplay}
                  </a>
                </li>
              ) : null}
              {showLocation ? (
                <li>
                  <span className="site-footer__contact-label">Location</span>
                  <span className="site-footer__contact-value">{contactInfo.location}</span>
                </li>
              ) : null}
              {showHours ? (
                <li>
                  <span className="site-footer__contact-label">Hours</span>
                  <span className="site-footer__contact-value">{contactInfo.hours}</span>
                </li>
              ) : null}
            </ul>
          </div>

          <div className="site-footer__column site-footer__connect">
            <h2 className="site-footer__heading">Connect</h2>
            {showInstagram ? (
              <>
                {/* Instagram block when a handle and URL are configured. */}
                <p className="site-footer__connect-copy">
                  Follow studio updates on Instagram. Contact Sandra with commission or shop
                  questions.
                </p>
                <a
                  href={contactInfo.instagramUrl!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="site-footer__social-link"
                >
                  <InstagramIcon className="site-footer__social-icon" />
                  <span>{contactInfo.instagramHandle}</span>
                </a>
              </>
            ) : (
              <>
                {/* Fallback CTA when Instagram is not configured. */}
                <p className="site-footer__connect-copy">
                  Questions about a commission or shop piece? Contact Sandra.
                </p>
                <Link href="/contact" className="site-footer__social-link">
                  Contact the studio
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="site-footer__bar">
        <div className="container-page site-footer__bar-inner">
          <p className="site-footer__copyright">
            © {year} Sandra Armstrong. All rights reserved.
          </p>
          <div className="site-footer__bar-actions">
            {/* Theme toggle lives in the footer bar beside legal links. */}
            <ThemeToggle />
            <nav className="site-footer__legal" aria-label="Legal">
              <ul className="site-footer__legal-list">
                {footerLegalLinks.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="site-footer__legal-link">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}
