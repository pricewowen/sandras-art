'use client'

// Password field with hold-to-reveal toggle and shared form-field error styling.
import { InputHTMLAttributes, forwardRef, useState, type ReactNode } from 'react'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  /** Red border / aria-invalid without a separate text error row. */
  invalid?: boolean
  required?: boolean
  children?: ReactNode
}

function EyeIcon({ open }: { open: boolean }) {
  // open shows the visible-eye glyph, closed shows the slashed hidden-eye glyph.
  if (open) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="form-field__toggle-icon"
        aria-hidden="true"
      >
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="form-field__toggle-icon"
      aria-hidden="true"
    >
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5" />
      <path d="M9.4 5.6C10.2 5.4 11.1 5.3 12 5.3c6 0 9.5 6.7 9.5 6.7a16.6 16.6 0 0 1-3.3 3.9" />
      <path d="M6.1 6.1A16.3 16.3 0 0 0 2.5 12S6 18.7 12 18.7c1.1 0 2.1-.2 3.1-.5" />
    </svg>
  )
}

/**
 * Password input that reveals only while the eye control is held.
 * Click-toggle is avoided so the value does not stay visible after focus moves.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, invalid = false, required, id, className = '', children, ...props }, ref) => {
    // Fall back to password when neither id nor name is provided.
    const inputId = id ?? props.name ?? 'password'
    const [visible, setVisible] = useState(false)
    const errorId = `${inputId}-error`
    // invalid can mark the field without rendering an error message row.
    const showInvalid = Boolean(error) || invalid

    return (
      <div className="form-field">
        <label htmlFor={inputId} className="form-field__label">
          {label}
          {required ? (
            <span className="form-field__required" aria-hidden>
              *
            </span>
          ) : null}
        </label>
        <div className="form-field__password-wrap">
          <input
            ref={ref}
            id={inputId}
            // Toggle switches type between password and text while the reveal button is held.
            type={visible ? 'text' : 'password'}
            aria-invalid={showInvalid ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`field-control form-field__input form-field__input--password ${
              showInvalid ? 'field-control--invalid' : ''
            } ${className}`}
            {...props}
          />
          <button
            type="button"
            className="form-field__toggle field-control"
            aria-label="Hold to show password"
            title="Hold to show password"
            // Hold pointer or Space/Enter to reveal then hide again on release.
            onPointerDown={(event) => {
              event.preventDefault()
              // Capture keeps release events even if the pointer leaves the button.
              ;(event.currentTarget as HTMLButtonElement).setPointerCapture(event.pointerId)
              setVisible(true)
            }}
            onPointerUp={() => setVisible(false)}
            onPointerCancel={() => setVisible(false)}
            onLostPointerCapture={() => setVisible(false)}
            onKeyDown={(event) => {
              if (event.key === ' ' || event.key === 'Enter') {
                event.preventDefault()
                setVisible(true)
              }
            }}
            onKeyUp={(event) => {
              if (event.key === ' ' || event.key === 'Enter') {
                event.preventDefault()
                setVisible(false)
              }
            }}
            // Blur always hides so a focused leave cannot leave the value readable.
            onBlur={() => setVisible(false)}
          >
            <EyeIcon open={visible} />
          </button>
        </div>
        {error ? (
          <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            {error}
          </p>
        ) : null}
        {/* Optional slot for strength hints or helper links under the field */}
        {children}
      </div>
    )
  },
)

PasswordInput.displayName = 'PasswordInput'
