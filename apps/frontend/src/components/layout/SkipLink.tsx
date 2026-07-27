// First focusable control for keyboard users. Lives at the top of the root layout.
// Clicking or activating jumps past header chrome to the #main landmark on the page.
export default function SkipLink() {
  return (
    <a href="#main" className="skip-link">
      Skip to main content
    </a>
  )
}
