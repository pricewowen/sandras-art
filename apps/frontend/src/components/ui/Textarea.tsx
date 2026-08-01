// Labeled textarea with optional hint, character count, and inline error row.
// Used for commission briefs, artwork descriptions, and similar long fields.
// Parent owns value and the API body field this text becomes on submit.
import { TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  required?: boolean
  // Helper copy between the label and control.
  hint?: string
  /**
   * @deprecated Hint rows always reserve space so paired grid fields stay aligned.
   * Kept so existing call sites compile without churn.
   */
  reserveHint?: boolean
  // When true, shows currentLength and optional maxLength beside the label.
  showCount?: boolean
  maxLength?: number
}

/**
 * Shared multiline form field.
 * Optional count sits beside the label when showCount is enabled.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      required,
      hint,
      reserveHint: _reserveHint = false,
      showCount,
      maxLength,
      id,
      className = '',
      value,
      ...props
    },
    ref,
  ) => {
    // Prefer an explicit id, then fall back to the field name for label htmlFor.
    const textareaId = id ?? props.name
    const errorId = textareaId ? `${textareaId}-error` : undefined
    const hintId = hint && textareaId ? `${textareaId}-hint` : undefined
    // aria-describedby wires hint and error text to the control.
    const describedBy =
      [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined
    // Count only tracks string values. Uncontrolled textareas show zero until typed.
    const currentLength = typeof value === 'string' ? value.length : 0

    const labelEl = (
      <label htmlFor={textareaId} className="form-field__label">
        {label}
        {required ? (
          <span className="form-field__required" aria-hidden>
            *
          </span>
        ) : null}
      </label>
    )

    return (
      <div className="form-field">
        {showCount ? (
          // Count sits beside the label when showCount is enabled.
          <div className="form-field__label-row">
            {labelEl}
            <span className="form-field__count" aria-live="polite">
              {currentLength}
              {maxLength ? ` / ${maxLength}` : ''}
            </span>
          </div>
        ) : (
          labelEl
        )}
        {/* Always reserve the hint row so paired grid fields keep controls aligned. */}
        <p
          id={hintId}
          className={
            hint ? 'form-field__hint' : 'form-field__hint form-field__hint--spacer'
          }
          aria-hidden={hint ? undefined : true}
        >
          {hint ?? '\u00a0'}
        </p>
        <div className="form-field__control">
          <textarea
            ref={ref}
            id={textareaId}
            value={value}
            maxLength={maxLength}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={`field-control form-field__input form-field__input--textarea ${
              error ? 'field-control--invalid' : ''
            } ${className}`}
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
      </div>
    )
  },
)

Textarea.displayName = 'Textarea'
