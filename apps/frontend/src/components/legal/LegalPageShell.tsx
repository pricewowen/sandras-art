// Shared legal page chrome for privacy and terms routes.
// No API fetch. Children carry static policy body from the page files.
// Commission and sign-up forms link here. acceptedTerms consent is client-only.
// Presentational only. Pages own metadata, effective date, and long-form copy.
import Link from 'next/link'

type LegalPageShellProps = {
  // H1 text for the policy page (Privacy Policy or Terms of Use).
  title: string
  // Short supporting sentence under the title.
  lede: string
  // Shown under the lede as "Effective {date}".
  effectiveDate: string
  // Long policy body from the privacy or terms page.
  children: React.ReactNode
}

/**
 * Shared layout for Privacy Policy and Terms of Use pages.
 * Children carry the long policy body. This shell only owns the intro chrome.
 */
export default function LegalPageShell({
  title,
  lede,
  effectiveDate,
  children,
}: LegalPageShellProps) {
  return (
    <div className="legal-page">
      {/* aria-labelledby ties the section to the H1 for assistive tech. */}
      <section className="legal-page__section" aria-labelledby="legal-page-heading">
        <div className="container-page legal-page__inner">
          {/* Page intro block shared by privacy and terms routes */}
          <header className="page-intro legal-page__header">
            <p className="subheading">Studio policies</p>
            <h1 id="legal-page-heading" className="page-intro__title font-display">
              {title}
            </h1>
            <p className="page-intro__lede">{lede}</p>
            {/* Effective date is plain text from the page const, not fetched. */}
            <p className="legal-page__meta">Effective {effectiveDate}</p>
          </header>

          {/* rte styles long legal paragraphs and lists from the page children. */}
          <div className="rte legal-page__rte">
            {children}

            {/* Footer escape hatch back to the marketing home page. */}
            <p className="rte__footer legal-page__back">
              <Link href="/">Back to home</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
