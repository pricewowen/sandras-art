// Stroke Instagram glyph used in footer, Instagram feed follow CTA, and contact channels.
// Decorative only. Parent link or button supplies the accessible name and href.
interface InstagramIconProps {
  // Optional className lets callers size and color the mark via CSS.
  className?: string
}

/** Decorative Instagram mark. Parent link supplies the accessible name. */
export default function InstagramIcon({ className }: InstagramIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      // Decorative only. The surrounding link or button carries the label.
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      {/* Camera flash dot in the top-right corner of the mark. */}
      <circle cx="17.25" cy="6.75" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}
