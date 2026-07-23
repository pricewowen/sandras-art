// Labeled native select with optional placeholder row and hint spacer.
import { SelectHTMLAttributes, forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  required?: boolean
  hint?: string
  /** When true (default), always reserve one hint line so paired fields stay aligned. */
  reserveHint?: boolean
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      required,
      hint,
      reserveHint = false,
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
    const showHintSlot = Boolean(hint) || reserveHint
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined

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
        {showHintSlot ? (
          <p
            id={hintId}
            className={`form-field__hint${hint ? '' : ' form-field__hint--spacer'}`}
            aria-hidden={hint ? undefined : true}
          >
            {hint || '\u00A0'}
          </p>
        ) : null}
        <select
          ref={ref}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`field-control form-field__input form-field__input--select ${
            error ? 'field-control--invalid' : ''
          } ${className}`}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {/* options map value and label pairs from the caller */}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

Select.displayName = 'Select'
