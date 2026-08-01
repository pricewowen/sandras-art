// Chevron affordance on desk rows that link to detail pages.
// Decorative only. The parent Link carries the accessible name and the navigation target.
// Used on commission, order, and user desk lists after in-memory filters run.
export default function AdminRowOpenArrow() {
  return (
    <span className="admin-desk-row__edit" aria-hidden>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="admin-desk-row__icon"
      >
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  )
}
