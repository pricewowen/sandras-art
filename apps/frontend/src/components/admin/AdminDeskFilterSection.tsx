import type { ReactNode } from 'react'

// Shared section chrome for admin and account desk filter sidebars.
// Parent still owns draft state and commit handlers. This only wraps heading markup.

type AdminDeskFilterSectionProps = {
  // Id shared by the h3 and aria-labelledby on the section.
  headingId: string
  title: string
  children: ReactNode
}

/** Browse-sidebar section with a labelled heading. Same classes as the desk filter UI. */
export default function AdminDeskFilterSection({
  headingId,
  title,
  children,
}: AdminDeskFilterSectionProps) {
  return (
    <section className="browse-sidebar__section" aria-labelledby={headingId}>
      <h3 id={headingId} className="browse-sidebar__heading">
        {title}
      </h3>
      {children}
    </section>
  )
}
