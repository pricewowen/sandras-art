// Contact page with channels, studio visit details, FAQ, and closing CTAs.
// Static marketing content only. Contact values come from lib/data/contact helpers.
// FAQ payment copy matches Stripe checkout (shop) and full-offer commission pay after approval.
// Commission CTA goes to /commission (form, then validate, then create via gateway).
import type { Metadata } from 'next'
import ImageWithFallback from '@/components/ui/ImageWithFallback'
import Link from 'next/link'
import { homeSectionAttrs } from '@/components/home/homeBand'
import ScrollReveal from '@/components/ui/ScrollReveal'
import { publicPageMetadata } from '@/lib/seo/siteMetadata'
import {
  contactInfo,
  hasContactHours,
  hasContactInstagram,
  hasContactLocation,
  hasContactPhone,
} from '@/lib/data/contact'

export const metadata: Metadata = publicPageMetadata({
  title: 'Contact',
  description:
    'Contact Sandra Armstrong in Calgary for commissions, shop questions, studio visits, and press inquiries. Reach out when you are ready to start.',
  path: '/contact',
})

// Static FAQ copy for payment, timing, and Calgary fulfillment.
const faqs = [
  {
    name: 'What payment methods do you accept?',
    note: 'Cards only, through Stripe. Shop pieces are paid at checkout. Commissions are paid after approval.',
  },
  {
    name: 'When do I pay for a commission?',
    note: 'Payment is due after I approve your request. Approval confirms the project can begin.',
  },
  {
    name: 'How long do commissions usually take?',
    note: 'Most take several weeks from approval to completion. Timing depends on size, materials, and studio schedule.',
  },
  {
    name: 'Do you offer pickup or drop-off in Calgary?',
    note: 'Calgary pickup or drop-off only. No shipping. Choose one on the purchase or commission form.',
  },
]

export default function ContactPage() {
  // Light and dark band classes match the about and home section rhythm.
  const light = homeSectionAttrs('light').className
  const dark = homeSectionAttrs('dark').className

  // Optional phone and Instagram rows only appear when contact helpers say they are set.
  const contactWays = [
    {
      title: 'Email',
      value: contactInfo.email,
      href: `mailto:${contactInfo.email}`,
    },
    ...(hasContactPhone()
      ? [
          {
            title: 'Phone',
            value: contactInfo.phoneDisplay!,
            href: `tel:${contactInfo.phone}`,
          },
        ]
      : []),
    ...(hasContactInstagram()
      ? [
          {
            title: 'Instagram',
            value: contactInfo.instagramHandle!,
            href: contactInfo.instagramUrl!,
            external: true as const,
          },
        ]
      : []),
  ]

  // Visit section bullets plus optional Google Maps embed when location is configured.
  const visitDetails = [
    ...(hasContactLocation()
      ? [{ name: 'Studio address', note: contactInfo.location! }]
      : []),
    ...(hasContactHours() ? [{ name: 'Hours', note: contactInfo.hours! }] : []),
    {
      name: 'How to book',
      note: 'Email a few preferred dates. I will confirm your visit and send details.',
    },
    {
      name: 'What to expect',
      note: 'Plan for 45 to 60 minutes to see materials, finished work, and ask project questions.',
    },
  ]

  const showMap = hasContactLocation()
  // Google Maps embed uses the configured studio location as the query.
  const mapEmbedSrc = showMap
    ? `https://maps.google.com/maps?q=${encodeURIComponent(contactInfo.location!)}&z=15&output=embed`
    : null

  return (
    <div className="contact-page">
      {/* Hero with direct contact channels */}
      <section className={`${light} contact-meet`} aria-labelledby="contact-meet-heading">
        <div className="container-page contact-meet__grid">
          <ScrollReveal variant="slide-left" className="contact-meet__media-reveal">
            <div className="contact-meet__media">
              <ImageWithFallback
                src="/images/contact/contact-meet.png"
                alt="Studio workbench prepared for writing, with wood slices and a blank note"
                fill
                priority
                className="object-cover"
                sizes="(min-width: 900px) 52vw, 100vw"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal variant="slide-right" delay={100}>
            <div className="contact-meet__copy">
              <p className="subheading">Get in touch</p>
              <h1 id="contact-meet-heading" className="contact-meet__title font-display">
                Contact
              </h1>
              <p className="contact-meet__lede">
                Ask about commissions, shop pieces, or studio visits. I usually
                reply within one to three business days.
              </p>

              <ul className="contact-meet__channels">
                {contactWays.map((way) => (
                  <li key={way.title} className="contact-meet__channel">
                    <h2 className="contact-meet__channel-title font-display">{way.title}</h2>
                    <a
                      href={way.href}
                      className="contact-meet__channel-action"
                      {...('external' in way && way.external
                        ? { target: '_blank', rel: 'noopener noreferrer' }
                        : {})}
                    >
                      {way.value}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Studio visit details and optional map embed */}
      <section className={`${dark} contact-visit`} aria-labelledby="contact-visit-heading">
        <div
          className={`container-page contact-visit__grid${showMap ? '' : ' contact-visit__grid--copy-only'}`}
        >
          <ScrollReveal variant="slide-right" delay={100}>
            <div className="contact-visit__copy">
              <p className="subheading">In person</p>
              <h2 id="contact-visit-heading" className="contact-visit__title font-display">
                Studio visits
              </h2>
              <p className="contact-visit__lede">
                Visit by appointment in Calgary. See materials and finished work before you commission or buy.
              </p>

              <ul className="contact-visit__list">
                {visitDetails.map((item) => (
                  <li key={item.name} className="contact-visit__item">
                    <h3 className="contact-visit__name font-display">{item.name}</h3>
                    <p className="contact-visit__note">{item.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          </ScrollReveal>

          {showMap && mapEmbedSrc ? (
            <ScrollReveal variant="slide-left" className="contact-visit__media-reveal">
              <div className="contact-visit__map">
                <iframe
                  title={`Studio map: ${contactInfo.location}`}
                  src={mapEmbedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </ScrollReveal>
          ) : null}
        </div>
      </section>

      {/* Static FAQ list before the closing CTA band */}
      <section className={`${light} contact-faq`} aria-labelledby="contact-faq-heading">
        <div className="container-page">
          <ScrollReveal variant="fade-up">
            <header className="contact-block-header">
              <p className="subheading">Before you write</p>
              <h2 id="contact-faq-heading" className="contact-block-header__title font-display">
                Common questions
              </h2>
              <p className="contact-block-header__lede">
                Quick answers on payment, timing, and Calgary pickup or drop-off.
              </p>
            </header>
          </ScrollReveal>

          <ul className="contact-faq__list">
            {faqs.map((faq, index) => (
              <li key={faq.name}>
                <ScrollReveal variant="fade-up" delay={index * 50} once>
                  <article className="contact-faq__item">
                    <h3 className="contact-faq__question font-display">{faq.name}</h3>
                    <p className="contact-faq__answer">{faq.note}</p>
                  </article>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={`${dark} contact-invite`} aria-labelledby="contact-invite-heading">
        <div className="container-page contact-invite__grid">
          <ScrollReveal variant="fade-up">
            <div className="contact-invite__copy">
              <p className="subheading">Next step</p>
              <h2 id="contact-invite-heading" className="contact-invite__title font-display">
                Start another way
              </h2>
              <p className="contact-invite__lede">
                Request a custom piece for your space, or browse originals ready
                to buy in the shop.
              </p>
              <div className="contact-invite__actions">
                <Link
                  href="/commission"
                  className="btn-pill btn-pill--lg btn-pill--primary feature-row__cta-btn"
                >
                  Request a commission
                </Link>
                <Link href="/shop" className="btn-pill btn-pill--lg btn-pill--secondary feature-row__cta-btn">
                  Shop originals
                </Link>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="fade-up" delay={120} className="contact-invite__media-reveal">
            <div className="contact-invite__media">
              <ImageWithFallback
                src="/images/contact/contact-invite.png"
                alt="Finished round wood mosaic panel with sorted wood slices nearby"
                fill
                className="object-cover"
                sizes="(min-width: 900px) 50vw, 100vw"
              />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  )
}
