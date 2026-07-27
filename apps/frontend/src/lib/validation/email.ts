// Shared client-side email shape check used by sign-in, sign-up, and commission forms.
// Simple local@domain pattern. Not a full RFC parser.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Trim whitespace then test against the simple local@domain pattern.
// Callers use this inside form validators before any auth or commission API call.
export function isValidEmail(value: string) {
  return EMAIL_PATTERN.test(value.trim())
}
