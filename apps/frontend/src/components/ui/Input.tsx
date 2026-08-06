// Labeled text input. Hint sits under the label; error sits under the control.
// Shared form control for auth, commission, account, and admin forms.
// Parent owns value, validation, and the API submit that consumes the field.
import { InputHTMLAttributes, ReactNode, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  // Inline error row under the control. Also sets aria-invalid.
  error?: string
  required?: boolean
  // Helper copy between the label and control.
  hint?: string
  // Optional overlay/sibling inside the control (e.g. CadPrice soft amount hint).
  afterInput?: ReactNode
}

/**
 * Shared form text field, wiring label, hint, and error ids so assistive tech can
 * describe the control. Currency and quote masks live in CadPriceInput and QuotedTitleInput.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      required,
      hint,
      afterInput,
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
        {/* Always reserve the hint row so grid siblings keep inputs Y-aligned. */}
        <p
          id={hintId}
          className={
            hint ? 'form-field__hint' : 'form-field__hint form-field__hint--spacer'
          }
          aria-hidden={hint ? undefined : true}
        >
          {hint ?? '\u00a0'}
        </p>
        <div
          className={
            afterInput
              ? 'form-field__control form-field__control--with-addon'
              : 'form-field__control'
          }
        >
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
          {afterInput}
          {error ? (
            <p id={errorId} className="form-field-error" role="alert" aria-live="polite">
              <span className="form-field-error__icon" aria-hidden>
                !
              </span>
              {error}
            </p>
          ) : null}
        </div>
      </div>
    )
  },
)

Input.displayName = 'Input'
