import Link from 'next/link'
import SectionHeader from '@/components/ui/SectionHeader'
import { contactInfo } from '@/lib/data/contact'

export const metadata = {
  title: 'Terms of Use',
}

export default function TermsPage() {
  return (
    <section className="section-gap">
      <div className="container-page container-narrow">
        <SectionHeader
          titleAs="h1"
          eyebrow="Legal"
          title="Terms of Use"
          description="Terms governing use of this website and its content."
        />

        <div className="rte">
          <p>
            By using this website, you agree to the following terms. If you do not agree, please do
            not use the site.
          </p>

          <h2 className="section-header__title font-display">Website content</h2>
          <p>
            All images, text, and artwork shown on this site are the property of Sandra Armstrong
            unless otherwise noted. Content is provided for personal viewing and reference. You may
            not reproduce, distribute, or use images or text without written permission.
          </p>

          <h2 className="section-header__title font-display">Commissions and sales</h2>
          <p>
            Availability, pricing, and timelines for artwork and commissions are subject to change.
            A separate agreement may apply when you purchase or commission a piece. Nothing on this
            site constitutes a binding offer until confirmed in writing.
          </p>

          <h2 className="section-header__title font-display">Disclaimer</h2>
          <p>
            This site is provided on an &ldquo;as is&rdquo; basis. While we aim to keep information
            accurate and up to date, we make no warranties about completeness or suitability for a
            particular purpose.
          </p>

          <h2 className="section-header__title font-display">Contact</h2>
          <p>
            For questions about these terms, contact{' '}
            <a href={`mailto:${contactInfo.email}`}>{contactInfo.email}</a>.
          </p>

          <p className="rte__footer">
            <Link href="/">Back to home</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
