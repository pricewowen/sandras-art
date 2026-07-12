import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  /** Reserve error-row height without showing or announcing a message (layout sizers). */
  reserveErrorSpace?: boolean
  required?: boolean
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, reserveErrorSpace = false, required, hint, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name
    const errorId = inputId ? `${inputId}-error` : undefined
    const hintId = hint && inputId ? `${inputId}-hint` : undefined
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined
    const showErrorMessage = Boolean(error)
    const showErrorRow = showErrorMessage || reserveErrorSpace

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
        {hint ? (
          <p id={hintId} className="form-field__hint">
            {hint}
          </p>
        ) : null}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={showErrorMessage ? true : undefined}
          aria-describedby={describedBy}
          className={`field-control form-field__input ${
            showErrorMessage ? 'field-control--invalid' : ''
          } ${className}`}
          {...props}
        />
        {showErrorRow ? (
          <p
            id={showErrorMessage ? errorId : undefined}
            className={`form-field-error${reserveErrorSpace && !showErrorMessage ? ' form-field-error--space' : ''}`}
            role={showErrorMessage ? 'alert' : undefined}
            aria-live={showErrorMessage ? 'polite' : undefined}
            aria-hidden={reserveErrorSpace && !showErrorMessage ? true : undefined}
          >
            {showErrorMessage ? (
              <>
                <span className="form-field-error__icon" aria-hidden>
                  !
                </span>
                {error}
              </>
            ) : null}
          </p>
        ) : null}
      </div>
    )
  },
)

Input.displayName = 'Input'
