// Stroke Google Maps pin glyph for the contact “Open on Google Maps” CTA.
// Decorative only. Parent link supplies the accessible name and href.
interface GoogleMapsIconProps {
  className?: string
}

/** Decorative map-pin mark. Parent link supplies the accessible name. */
export default function GoogleMapsIcon({ className }: GoogleMapsIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}
