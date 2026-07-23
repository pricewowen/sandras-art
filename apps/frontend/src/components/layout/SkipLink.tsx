// First focusable link for keyboard users. Jumps past header chrome to #main.
export default function SkipLink() {
  return (
    <a href="#main" className="skip-link">
      Skip to main content
    </a>
  )
}
