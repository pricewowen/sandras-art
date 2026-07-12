import { SelectHTMLAttributes, forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  /** Reserve error-row height without showing or announcing a message (layout sizers). */
  reserveErrorSpace?: boolean
  required?: boolean
  hint?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      reserveErrorSpace = false,
      required,
      hint,
      id,
      options,
      placeholder,
      className = '',
      ...props
    },
    ref,
  ) => {
    const selectId = id ?? props.name
    const errorId = selectId ? `${selectId}-error` : undefined
    const hintId = hint && selectId ? `${selectId}-hint` : undefined
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined
    const showErrorMessage = Boolean(error)
    const showErrorRow = showErrorMessage || reserveErrorSpace

    return (
      <div className="form-field">
        <label htmlFor={selectId} className="form-field__label">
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
        <select
          ref={ref}
          id={selectId}
          aria-invalid={showErrorMessage ? true : undefined}
          aria-describedby={describedBy}
          className={`field-control form-field__input form-field__input--select ${
            showErrorMessage ? 'field-control--invalid' : ''
          } ${className}`}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

Select.displayName = 'Select'
