import Image from 'next/image'
import Link from 'next/link'
import ThemeToggle from '@/components/theme/ThemeToggle'
import { contactInfo } from '@/lib/data/contact'
import { footerExploreLinks, footerLegalLinks } from '@/lib/data/siteNav'

function InstagramIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="site-footer__social-icon"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.25" cy="6.75" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer mt-auto">
      <div className="site-footer__main">
        <div className="container-page site-footer__grid">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__logo-link" aria-label="Sandra Armstrong — Home">
              <Image
                src="/images/brand/logo.png"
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
              Original wall panels, furniture inlays, and custom installations built from
              tree-ring cross-sections in Calgary, Alberta.
            </p>
          </div>

          <nav className="site-footer__column" aria-label="Footer navigation">
            <h2 className="site-footer__heading">Explore</h2>
            <ul className="site-footer__links">
              {footerExploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="site-footer__link">
                    {link.label}
                  </Link>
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
              <li>
                <span className="site-footer__contact-label">Phone</span>
                <a href={`tel:${contactInfo.phone}`} className="site-footer__link">
                  {contactInfo.phoneDisplay}
                </a>
              </li>
              <li>
                <span className="site-footer__contact-label">Location</span>
                <span className="site-footer__contact-value">{contactInfo.location}</span>
              </li>
              <li>
                <span className="site-footer__contact-label">Hours</span>
                <span className="site-footer__contact-value">{contactInfo.hours}</span>
              </li>
            </ul>
          </div>

          <div className="site-footer__column site-footer__connect">
            <h2 className="site-footer__heading">Connect</h2>
            <p className="site-footer__connect-copy">
              Follow studio updates on Instagram or start a conversation about a commission.
            </p>
            <a
              href={contactInfo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="site-footer__social-link"
            >
              <InstagramIcon />
              <span>{contactInfo.instagramHandle}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="site-footer__bar">
        <div className="container-page site-footer__bar-inner">
          <p className="site-footer__copyright">
            © {year} Sandra Armstrong. All rights reserved.
          </p>
          <div className="site-footer__bar-actions">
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
