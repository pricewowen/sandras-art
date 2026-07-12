import { contactInfo } from '@/lib/data/contact'
import SectionHeader from '@/components/ui/SectionHeader'

function ContactCard({
  title,
  children,
  href,
  external,
}: {
  title: string
  children: React.ReactNode
  href?: string
  external?: boolean
}) {
  const className =
    'card-border flex min-h-[88px] flex-col justify-center p-6 transition-shadow hover:shadow-md'

  if (href) {
    return (
      <a
        href={href}
        className={className}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <p className="text-base font-semibold uppercase tracking-wide">{title}</p>
        <p className="mt-2 text-base font-medium underline underline-offset-2">{children}</p>
      </a>
    )
  }

  return (
    <div className={className}>
      <p className="text-base font-semibold uppercase tracking-wide">{title}</p>
      <p className="mt-2 text-base">{children}</p>
    </div>
  )
}

export default function ContactPage() {
  return (
    <section className="section-gap">
      <div className="container-page">
        <SectionHeader
          titleAs="h1"
          eyebrow="Get in touch"
          title="Contact Sandra"
          description="Questions about a piece, a commission, or studio visits? Reach out by email, phone, or Instagram."
        />

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <ContactCard title="Email" href={`mailto:${contactInfo.email}`}>
            {contactInfo.email}
          </ContactCard>
          <ContactCard title="Instagram" href={contactInfo.instagramUrl} external>
            {contactInfo.instagramHandle}
          </ContactCard>
          <ContactCard title="Phone" href={`tel:${contactInfo.phone}`}>
            {contactInfo.phoneDisplay}
          </ContactCard>
          <ContactCard title="Location">{contactInfo.location}</ContactCard>
          <ContactCard title="Hours">{contactInfo.hours}</ContactCard>
        </div>
      </div>
    </section>
  )
}
