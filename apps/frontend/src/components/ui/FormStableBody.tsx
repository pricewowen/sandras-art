import type { ReactNode } from 'react'

/**
 * Locks form height to the "field errors visible" layout via a hidden sizer.
 * Live content overlays that height; the submit section stays bottom-pinned
 * so it does not move when field errors appear.
 */
export default function FormStableBody({
  sizer,
  children,
}: {
  sizer: ReactNode
  children: ReactNode
}) {
  return (
    <div className="form-stable-body">
      <div className="form-stable-sizer" aria-hidden="true" inert>
        {sizer}
      </div>
      <div className="form-stable-live">{children}</div>
    </div>
  )
}
