import Link from 'next/link'
import SectionHeader from '@/components/ui/SectionHeader'
import { contactInfo } from '@/lib/data/contact'

export const metadata = {
  title: 'Privacy Policy',
}

export default function PrivacyPage() {
  return (
    <section className="section-gap">
      <div className="container-page container-narrow">
        <SectionHeader
          titleAs="h1"
          eyebrow="Legal"
          title="Privacy Policy"
          description="How this site handles information when you browse or get in touch."
        />

        <div className="rte mt-10 space-y-6 text-base leading-relaxed">
          <p>
            Sandra Armstrong respects your privacy. This policy explains what information may be
            collected when you use this website and how it is used.
          </p>

          <h2 className="font-display text-3xl">Information we collect</h2>
          <p>
            When you contact the studio by email, phone, or through forms on this site, we receive
            the details you choose to share, such as your name, email address, phone number, and
            project information.
          </p>
          <p>
            Like most websites, basic technical data (browser type, pages visited, and general
            usage) may be collected automatically through standard server logs or analytics tools
            used to improve the site experience.
          </p>

          <h2 className="font-display text-3xl">How we use your information</h2>
          <p>
            Information is used to respond to inquiries, discuss commissions, schedule studio
            visits, and provide updates related to your project. We do not sell your personal
            information.
          </p>

          <h2 className="font-display text-3xl">Third-party services</h2>
          <p>
            Links to external services, such as Instagram, are governed by those platforms&apos;
            own privacy policies. Please review their terms when you leave this site.
          </p>

          <h2 className="font-display text-3xl">Contact</h2>
          <p>
            Questions about this policy can be sent to{' '}
            <a href={`mailto:${contactInfo.email}`} className="underline underline-offset-2">
              {contactInfo.email}
            </a>
            .
          </p>

          <p className="text-base opacity-80">
            <Link href="/" className="underline underline-offset-2">
              Back to home
            </Link>
          </p>
        </div>
      </div>
    </section>
  )
}
