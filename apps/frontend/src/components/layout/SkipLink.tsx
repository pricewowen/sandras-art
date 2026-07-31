// First focusable control for keyboard users. Lives at the top of the root layout.
// Clicking or activating jumps past header chrome to the #main landmark on the page.
// Presentational only. No auth or API. Works the same for public and admin routes.
export default function SkipLink() {
  // href="#main" matches the id on <main> in app/layout.tsx.
  return (
    <a href="#main" className="skip-link">
      Skip to main content
    </a>
  )
}
