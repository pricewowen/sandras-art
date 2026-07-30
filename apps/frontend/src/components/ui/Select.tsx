// Labeled native select with optional placeholder row and hint spacer.
// Shared with Input layout so paired fields align across commission and admin forms.
// Parent owns options, value, and the API submit that consumes the selected value.
import { ReactNode, SelectHTMLAttributes, forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  required?: boolean
  hint?: string
  /** Optional control on the hint row (for example AI assist), right-aligned. */
  hintAction?: ReactNode
  /** When true (default), always reserve one hint line so paired fields stay aligned. */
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
      hintAction,
      reserveHint = false,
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
    // reserveHint keeps a blank spacer line when paired columns need equal height.
    const showHintSlot = Boolean(hint) || Boolean(hintAction) || reserveHint
    // aria-describedby lists error then hint when both are present.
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
          <div className="form-field__hint-row">
            {hint || reserveHint ? (
              <p
                id={hintId}
                className={`form-field__hint${hint ? '' : ' form-field__hint--spacer'}`}
                aria-hidden={hint ? undefined : true}
              >
                {hint || '\u00A0'}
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
          {/* Empty value placeholder sits above real options when provided */}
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
