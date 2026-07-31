// Labeled text input. Hint and error sit under the control so grid siblings stay aligned.
// Shared form control for auth, commission, account, and admin forms.
// Parent owns value, validation, and the API submit that consumes the field.
import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  // Inline error row under the control. Also sets aria-invalid.
  error?: string
  required?: boolean
  // Helper copy under the control (never between label and input).
  hint?: string
  /**
   * @deprecated No longer needed. Hints render under the control so paired fields align.
   * Kept so existing call sites compile without churn.
   */
  reserveHint?: boolean
}

/**
 * Shared form text field.
 * Wires label, hint, and error ids so assistive tech can describe the control.
 * Currency and quote prefixes live in CadPriceInput and QuotedTitleInput value masks.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      required,
      hint,
      reserveHint: _reserveHint = false,
      id,
      className = '',
      ...props
    },
    ref,
  ) => {
    // Prefer an explicit id, then fall back to the field name for label htmlFor.
    const inputId = id ?? props.name
    const errorId = inputId ? `${inputId}-error` : undefined
    const hintId = hint && inputId ? `${inputId}-hint` : undefined
    // aria-describedby lists hint then error when both are present.
    const describedBy =
      [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined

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
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field-control form-field__input ${
            error ? 'field-control--invalid' : ''
          } ${className}`.trim()}
          {...props}
        />
        {/* Hint under the control so a sibling field without a hint stays Y-aligned. */}
        {hint ? (
          <p id={hintId} className="form-field__hint">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
            <span className="form-field-error__icon" aria-hidden>
              !
            </span>
            {error}
          </p>
        ) : null}
      </div>
    )
  },
)

Input.displayName = 'Input'
