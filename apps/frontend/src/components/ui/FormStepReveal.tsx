// Collapsible step section for multi-step studio forms.
// Closed steps stay mounted so React state inside them is not lost between steps.
// Parent wizard owns validation and API submit. This only toggles visibility.
import type { ReactNode } from 'react'

type FormStepRevealProps = {
  // When false, the panel stays mounted but inert so field values survive hide and show.
  open: boolean
  children: ReactNode
}

/**
 * Collapsible step section used by commission and artwork multi step forms.
 * Closed steps stay mounted so field state is not lost between steps.
 * Parent wizard owns validation and API submit. This only toggles visibility.
 */
export default function FormStepReveal({ open, children }: FormStepRevealProps) {
  // Closed steps stay in the DOM but inert so focus cannot land inside them.
  // data-open drives CSS height and opacity transitions without unmounting children.
  // Keep open steps focusable. inert on closed steps blocks tabbing into hidden fields.
  return (
    <div
      className="studio-form__reveal"
      data-open={open ? 'true' : 'false'}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <div className="studio-form__reveal-inner">
        <div className="studio-form__reveal-panel">
          <div className="studio-form__reveal-body">{children}</div>
        </div>
      </div>
    </div>
  )
}
