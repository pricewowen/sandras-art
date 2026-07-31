// Decorative overlay copy on linked artwork thumbnails.
// Hidden from screen readers because the surrounding link already names the piece.
// No navigation of its own. Parent Link or card owns the href to shop or portfolio detail.
function ExploreArrow() {
  // Small chevron drawn beside the explore label. Purely visual.
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      className="media-hover__explore-arrow"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

/**
 * Decorative overlay copy on linked artwork thumbnails.
 * Hidden from screen readers because the surrounding link already names the piece.
 */
export default function MediaHoverExplore({ label }: { label: string }) {
  // CSS under .media-hover shows this overlay on pointer hover and keyboard focus.
  return (
    <span className="media-hover__explore" aria-hidden="true">
      <span>{label}</span>
      <ExploreArrow />
    </span>
  )
}
