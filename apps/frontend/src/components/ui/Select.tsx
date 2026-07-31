// Labeled native select. Hint and error sit under the control so grid siblings stay aligned.
// Shared with Input layout so paired fields align across commission and admin forms.
// Parent owns options, value, and the API submit that consumes the selected value.
import { SelectHTMLAttributes, forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  required?: boolean
  // Helper copy under the control (never between label and input).
  hint?: string
  /**
   * @deprecated No longer needed. Hints render under the control so paired fields align.
   * Kept so existing call sites compile without churn.
   */
  reserveHint?: boolean
  // value and label pairs rendered as native option elements.
  options: { value: string; label: string }[]
  // Empty-value first option. Shown until the user picks a real value.
  placeholder?: string
}

/**
 * Shared form select.
 * Matches Input layout so paired fields align across commission and admin forms.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      required,
      hint,
      reserveHint: _reserveHint = false,
      id,
      options,
      placeholder,
      className = '',
      ...props
    },
    ref,
  ) => {
    // Prefer an explicit id, then fall back to the field name for label htmlFor.
    const selectId = id ?? props.name
    const errorId = selectId ? `${selectId}-error` : undefined
    const hintId = hint && selectId ? `${selectId}-hint` : undefined
    // aria-describedby lists hint then error when both are present.
    const describedBy =
      [hintId, error ? errorId : null].filter(Boolean).join(' ') || undefined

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
          {/* Empty value placeholder sits above real options when provided. */}
          {placeholder ? <option value="">{placeholder}</option> : null}
          {/* Options map value and label pairs from the caller. */}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

Select.displayName = 'Select'
