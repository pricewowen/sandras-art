// Labeled textarea with optional hint, character count, and inline error row.
// Used for commission briefs, artwork descriptions, and similar long fields.
// Parent owns value and the API body field this text becomes on submit.
import { ReactNode, TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  required?: boolean
  hint?: string
  /** Optional control on the hint row (for example AI assist), right-aligned. */
  hintAction?: ReactNode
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
      hintAction,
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
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined
    // Count only tracks string values. Uncontrolled textareas show zero until typed.
    const currentLength = typeof value === 'string' ? value.length : 0
    const showHintRow = Boolean(hint) || Boolean(hintAction)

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
        {showHintRow ? (
          <div className="form-field__hint-row">
            {hint ? (
              <p id={hintId} className="form-field__hint">
                {hint}
              </p>
            ) : (
              <span className="form-field__hint form-field__hint--spacer" aria-hidden>
                {'\u00A0'}
              </span>
            )}
            {hintAction ? (
              <div className="form-field__hint-action">{hintAction}</div>
            ) : null}
          </div>
        ) : null}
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
    )
  },
)

Textarea.displayName = 'Textarea'
