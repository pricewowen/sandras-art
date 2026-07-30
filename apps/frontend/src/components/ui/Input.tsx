// Labeled text input with optional hint spacer.
// Shared form control for auth, commission, account, and admin forms.
// Parent owns value, validation, and the API submit that consumes the field.
import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  // Inline error row under the control. Also sets aria-invalid.
  error?: string
  required?: boolean
  // Helper copy under the label. Optional.
  hint?: string
  /** When true, always reserve one hint line so paired fields stay aligned. */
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
      reserveHint = false,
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
    // reserveHint keeps a blank spacer line when paired columns need equal height.
    const showHintSlot = Boolean(hint) || reserveHint
    // aria-describedby lists error then hint when both are present.
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined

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
        {showHintSlot ? (
          // reserveHint keeps paired fields aligned when only one side has copy.
          <p
            id={hintId}
            className={`form-field__hint${hint ? '' : ' form-field__hint--spacer'}`}
            aria-hidden={hint ? undefined : true}
          >
            {hint || '\u00A0'}
          </p>
        ) : null}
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
