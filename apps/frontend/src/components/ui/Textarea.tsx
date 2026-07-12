import { TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  /** Reserve error-row height without showing or announcing a message (layout sizers). */
  reserveErrorSpace?: boolean
  required?: boolean
  hint?: string
  showCount?: boolean
  maxLength?: number
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      reserveErrorSpace = false,
      required,
      hint,
      showCount,
      maxLength,
      id,
      className = '',
      value,
      ...props
    },
    ref,
  ) => {
    const textareaId = id ?? props.name
    const errorId = textareaId ? `${textareaId}-error` : undefined
    const hintId = hint && textareaId ? `${textareaId}-hint` : undefined
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined
    const currentLength = typeof value === 'string' ? value.length : 0
    const showErrorMessage = Boolean(error)
    const showErrorRow = showErrorMessage || reserveErrorSpace

    return (
      <div className="form-field">
        <div className="form-field__label-row">
          <label htmlFor={textareaId} className="form-field__label">
            {label}
            {required ? (
              <span className="form-field__required" aria-hidden>
                *
              </span>
            ) : null}
          </label>
          {showCount ? (
            <span className="form-field__count" aria-live="polite">
              {currentLength}
              {maxLength ? ` / ${maxLength}` : ''}
            </span>
          ) : null}
        </div>
        {hint ? (
          <p id={hintId} className="form-field__hint">
            {hint}
          </p>
        ) : null}
        <textarea
          ref={ref}
          id={textareaId}
          value={value}
          maxLength={maxLength}
          aria-invalid={showErrorMessage ? true : undefined}
          aria-describedby={describedBy}
          className={`field-control form-field__input form-field__input--textarea ${
            showErrorMessage ? 'field-control--invalid' : ''
          } ${className}`}
          {...props}
        />
        {showErrorRow ? (
          <p
            id={showErrorMessage ? errorId : undefined}
            className={`form-field-error${reserveErrorSpace && !showErrorMessage ? ' form-field-error--space' : ''}`}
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

Textarea.displayName = 'Textarea'
