// Privacy policy route. Body copy is static JSX inside LegalPageShell.
// No API fetch. Optional phone and address lines come from contact helpers.
// Sign-up, commission form, and checkout flows link here.
// acceptedTerms on sign-up and commission is client-only consent before create.
// Listed in sitemap.ts. robots.txt allows crawlers on this public path.
import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPageShell from '@/components/legal/LegalPageShell'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'
import {
  contactInfo,
  hasContactLocation,
  hasContactPhone,
} from '@/lib/data/contact'

// SEO title, description, and canonical for /privacy via shared public helper.
export const metadata: Metadata = publicPageMetadata({
  title: 'Privacy Policy',
  description:
    'How Sandra Armstrong collects, uses, and protects personal information when you browse this site, shop, or request a commission.',
  path: '/privacy',
})

// Shown in LegalPageShell as "Effective {date}". Update when the policy text changes.
const EFFECTIVE_DATE = 'July 20, 2026'

// Privacy policy page content rendered inside LegalPageShell.
export default function PrivacyPage() {
  // Optional contact lines only render when phone or location env data is set.
  const phoneLine = hasContactPhone() ? contactInfo.phoneDisplay : null
  const addressLine = hasContactLocation() ? contactInfo.location : null

  return (
    <LegalPageShell
      title="Privacy Policy"
      lede="How this site collects and uses personal information."
      effectiveDate={EFFECTIVE_DATE}
    >
      {/* Static policy body. Keep legal wording intact when editing structure. */}
      <p>
        Sandra Armstrong operates a wood mosaic studio in Calgary, Alberta. This policy explains what
        personal information we collect through this site, why we collect it, and how we protect it.
        It is meant to be clear and specific to how the studio actually works.
      </p>

      {/* Contact block pulls email always, phone and address only when helpers say yes. */}
      <h2 className="legal-page__h2 font-display">1. Who to contact</h2>
      <p>
        Sandra Armstrong is responsible for personal information collected through this website.
        For privacy questions, access requests, corrections, or complaints, email{' '}
        <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
        {phoneLine ? <> or call {phoneLine}</> : null}
        {addressLine ? <>. Mail: {addressLine}</> : null}.
      </p>

      {/* Collect section mirrors real product surfaces: account, commission, shop, cookies. */}
      <h2 className="legal-page__h2 font-display">2. Information we collect</h2>
      <p>We may collect:</p>
      <ul className="legal-page__list">
        <li>
          Account details such as name, email, and password (stored as a secure hash) when you
          register
        </li>
        <li>
          Commission details such as name, email, phone, pickup or drop-off details, project notes,
          and reference images you upload
        </li>
        <li>
          Order details such as name, email, phone, and pickup or drop-off details when you buy
          through the shop
        </li>
        <li>
          Messages you send by email, phone, or other contact channels listed on this site
        </li>
        <li>
          Basic technical data needed to run the site, including a sign-in cookie and a light or dark
          theme preference stored in your browser
        </li>
      </ul>
      {/* Stripe holds card data. Studio systems never persist full PANs. */}
      <p>
        Card payments, when enabled, are processed by Stripe. We do not store full card numbers on
        studio systems.
      </p>

      <h2 className="legal-page__h2 font-display">3. How we use your information</h2>
      <p>We use personal information to:</p>
      <ul className="legal-page__list">
        <li>create and manage accounts</li>
        <li>review and fulfill commissions and shop orders</li>
        <li>arrange pickup, drop-off, and studio visits</li>
        <li>send transactional emails such as welcome messages, password resets, and order or commission updates</li>
        <li>keep the site secure and working properly</li>
        <li>meet legal and tax requirements</li>
      </ul>
      <p>
        By creating an account, submitting a form, or completing a purchase, you consent to this
        collection and use for those purposes. We do not sell your personal information.
      </p>

      <h2 className="legal-page__h2 font-display">4. Who we share it with</h2>
      <p>
        We share personal information only as needed to run the studio. That may include hosting and
        storage providers, email delivery, and payment processing. We may also share information when
        required by law or with your consent.
      </p>
      <p>
        The site is hosted in Canada on Microsoft Azure. Transactional email may be sent through
        Google mail services, which can process message data in the United States. Stripe payment
        processing, when enabled, is handled in Canada.
      </p>

      {/* JWT is HttpOnly via /api/auth/*. Theme preference is localStorage only, not a cookie. */}
      <h2 className="legal-page__h2 font-display">5. Cookies</h2>
      <p>
        We use a signed login cookie to keep you signed in. Your theme preference is saved in local
        browser storage. We do not use advertising cookies or third-party analytics tools on this
        site.
      </p>

      <h2 className="legal-page__h2 font-display">6. Retention and security</h2>
      <p>
        We keep personal information only as long as needed for the purpose it was collected, or as
        required by law. We use reasonable safeguards such as encrypted connections, hashed
        passwords, and limited admin access. No online system is perfectly secure. Contact us right
        away if you think your account or information has been compromised.
      </p>

      <h2 className="legal-page__h2 font-display">7. Your choices</h2>
      <p>
        You can ask to see or correct the personal information we hold about you, or withdraw
        consent for future use where the law allows. Email the contact above to make a written
        request. Under Alberta&apos;s Personal Information Protection Act (PIPA), we respond to
        access requests within 45 days, unless an extension is allowed. If you are not satisfied
        with our response, you may contact the Office of the Information and Privacy Commissioner of
        Alberta at{' '}
        <a href="https://oipc.ab.ca" target="_blank" rel="noopener noreferrer">
          oipc.ab.ca
        </a>
        .
      </p>

      <h2 className="legal-page__h2 font-display">8. Privacy breaches</h2>
      <p>
        If personal information is lost or accessed or disclosed without authorization, and there is
        a real risk of significant harm to an individual, we will notify the Office of the
        Information and Privacy Commissioner of Alberta without unreasonable delay, as required by
        PIPA. We will also notify affected individuals when required or appropriate.
      </p>

      <h2 className="legal-page__h2 font-display">9. Changes</h2>
      <p>
        We may update this policy from time to time. The effective date at the top of this page will
        change when we do. Continued use of the site after an update means you accept the revised
        policy.
      </p>

      {/* Cross-links to sibling legal route and the marketing contact page. */}
      <h2 className="legal-page__h2 font-display">10. Contact</h2>
      <p>
        Questions about this policy can be sent to{' '}
        <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>. See also the{' '}
        <Link href="/terms">Terms of Use</Link> and <Link href="/contact">Contact</Link> page.
      </p>
    </LegalPageShell>
  )
}
