// Terms of use route. Body copy is static JSX inside LegalPageShell.
// No API fetch. Optional phone and address lines come from contact helpers.
// Commission form acceptedTerms checkbox links here before submitCommission create.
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

// SEO title, description, and canonical for /terms via shared public helper.
export const metadata: Metadata = publicPageMetadata({
  title: 'Terms of Use',
  description:
    'Terms governing use of the Sandra Armstrong website, including shop purchases and custom commission requests from the studio.',
  path: '/terms',
})

// Shown in LegalPageShell as "Effective {date}". Update when the terms text changes.
const EFFECTIVE_DATE = 'July 20, 2026'

// Terms of use page content rendered inside LegalPageShell.
export default function TermsPage() {
  // Optional phone line only renders when contact helpers say it is configured.
  const phoneLine = hasContactPhone() ? contactInfo.phoneDisplay : null
  // Fall back to city copy when a street address is not configured.
  const addressLine = hasContactLocation()
    ? contactInfo.location
    : 'Calgary, Alberta, Canada'

  return (
    <LegalPageShell
      title="Terms of Use"
      lede="Rules for this site, shop purchases, and commissions."
      effectiveDate={EFFECTIVE_DATE}
    >
      {/* Static terms body. Keep legal wording intact when editing structure. */}
      <p>
        By using this website, creating an account, submitting a commission request, or placing an
        order, you agree to these Terms of Use. If you do not agree, please do not use the site.
        These terms work together with our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      {/* Studio identity block. addressLine falls back to city when env location is empty. */}
      <h2 className="legal-page__h2 font-display">1. About the studio</h2>
      <p>
        This site is operated by Sandra Armstrong in Calgary, Alberta, Canada. Business address:{' '}
        {addressLine}. Email: <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
        {phoneLine ? <>. Phone: {phoneLine}</> : null}.
      </p>

      <h2 className="legal-page__h2 font-display">2. Using the site</h2>
      <p>
        You must be able to form a binding contract under Alberta law to place an order or open an
        account. You agree to provide accurate information, keep your login details private, and not
        use the site for unlawful or harmful purposes.
      </p>

      <h2 className="legal-page__h2 font-display">3. Content and intellectual property</h2>
      <p>
        Images, text, videos, and artwork on this site belong to Sandra Armstrong unless otherwise
        noted. You may view them for personal reference. You may not copy, share, or use them
        commercially without written permission. Buying a piece does not transfer copyright unless
        we agree to that in writing.
      </p>
      <p>
        Handmade work varies in grain, tone, and exact appearance. Colours on your screen may differ
        from the finished piece.
      </p>

      <h2 className="legal-page__h2 font-display">4. Portfolio and shop</h2>
      <p>
        Portfolio pages showcase work and are not always an offer to sell. Shop listings show pieces
        that may be available at the listed price when checkout is enabled. Availability can change
        if a piece sells or is removed.
      </p>

      {/* CAD and Stripe match shop checkout and order-service money handling. */}
      <h2 className="legal-page__h2 font-display">5. Pricing and payment</h2>
      <p>
        Prices are in Canadian dollars (CAD) unless stated otherwise. Taxes are shown before you
        confirm payment when checkout is live. Card processing fees may be passed to the buyer where
        that is disclosed at checkout.
      </p>
      <p>
        When live payments are enabled, cards are processed through Stripe. We do not store full
        card numbers. Until checkout is live for a purchase, payment details may be confirmed
        directly with the studio.
      </p>

      {/* Fulfillment is pickup or drop-off only. Matches FulfillmentFields on shop and commission. */}
      <h2 className="legal-page__h2 font-display">6. Orders, pickup, and drop-off</h2>
      <p>
        Before you complete an online purchase, you will see the item description, price, taxes,
        pickup or drop-off details, and total in CAD, and you will have a chance to review and
        correct your order. Within 15 days after the purchase is made, we will provide a copy of the
        contract in electronic form, usually by email confirmation that includes those details,
        your name, and the contract date.
      </p>
      <p>
        Fulfillment is Calgary pickup or drop-off only. There is no shipping. Timing depends on the
        piece and studio schedule. Pickup and drop-off are by arrangement after payment is confirmed.
      </p>

      <h2 className="legal-page__h2 font-display">7. Returns and cancellations</h2>
      <p>
        Original artwork is handmade and often one of a kind. Unless a listing or confirmation says
        otherwise, finished originals are final sale after delivery or pickup, except where Alberta
        consumer law gives you a cancellation right, or the piece arrives damaged or materially
        different from the description. Contact us promptly with photos if something arrives damaged
        and we will work with you on a fair fix.
      </p>
      <p>
        For applicable Alberta internet sales contracts over $50, you may also have statutory
        cancellation rights if required disclosures were missing, if you did not receive a contract
        copy within 15 days, or if delivery is late under the Internet Sales Contract Regulation.
        Email <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a> to cancel when those
        rights apply.
      </p>

      <h2 className="legal-page__h2 font-display">8. Commissions</h2>
      {/* Form submit is an inquiry only. Product charges the full studio offer after acceptance, not a percent deposit at submit. */}
      <p>
        A commission request on this site is an inquiry, not a finished purchase. The studio may
        accept, decline, or suggest changes. After acceptance, deposit, scope, timeline, and
        delivery are confirmed by email or other writing. Custom work made to your specs has limited
        refund options once production has started, except where required by law or where the studio
        cannot complete the agreed work.
      </p>

      <h2 className="legal-page__h2 font-display">9. Third-party links</h2>
      <p>
        Links to Instagram, maps, payment pages, or other services are governed by those providers.
        We are not responsible for third-party sites we do not control.
      </p>

      <h2 className="legal-page__h2 font-display">10. Disclaimer</h2>
      <p>
        This site is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis. We aim
        to keep information accurate, but we do not guarantee uninterrupted or error-free service.
        To the fullest extent allowed by Alberta law, the studio is not liable for indirect or
        consequential damages from use of the site. Nothing here limits rights you cannot waive
        under Alberta consumer law.
      </p>

      <h2 className="legal-page__h2 font-display">11. Governing law</h2>
      <p>
        These terms are governed by the laws of Alberta and the applicable laws of Canada. Disputes
        are subject to the courts of Alberta, subject to any mandatory consumer protections that
        apply where you live.
      </p>

      <h2 className="legal-page__h2 font-display">12. Changes</h2>
      <p>
        We may update these terms from time to time. The effective date at the top of this page will
        change when we do. Continued use of the site after an update means you accept the revised
        terms for future use.
      </p>

      {/* Escape hatch to contact page. phoneLine is omitted when contact helpers have no phone. */}
      <h2 className="legal-page__h2 font-display">13. Contact</h2>
      <p>
        Questions about these terms can be sent to{' '}
        <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>
        {phoneLine ? <> or {phoneLine}</> : null}. More studio details are on the{' '}
        <Link href="/contact">Contact</Link> page.
      </p>
    </LegalPageShell>
  )
}
