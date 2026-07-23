// Labeled text input with optional hint spacer and prefix or suffix adornments.
import { InputHTMLAttributes, ReactNode, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  required?: boolean
  hint?: string
  /** When true (default), always reserve one hint line so paired fields stay aligned. */
  reserveHint?: boolean
  /** Non-editable text/node before the input (inside the control). */
  startAdornment?: ReactNode
  /** Non-editable text/node after the input (inside the control). */
  endAdornment?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      required,
      hint,
      reserveHint = false,
      startAdornment,
      endAdornment,
      id,
      className = '',
      ...props
    },
    ref,
  ) => {
    const inputId = id ?? props.name
    const errorId = inputId ? `${inputId}-error` : undefined
    const hintId = hint && inputId ? `${inputId}-hint` : undefined
    const showHintSlot = Boolean(hint) || reserveHint
    const describedBy =
      [error ? errorId : null, hintId].filter(Boolean).join(' ') || undefined
    const adorned = startAdornment != null || endAdornment != null

    // Adorned inputs use a wrapper control so prefix and suffix align with the field.
    const control = (
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={
          adorned
            ? `quoted-title-input__control ${className}`.trim()
            : `field-control form-field__input ${
                error ? 'field-control--invalid' : ''
              } ${className}`.trim()
        }
        {...props}
      />
    )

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
        {adorned ? (
          <div
            className={`field-control form-field__input form-field__input--adorned${
              error ? ' field-control--invalid' : ''
            }`}
          >
            {startAdornment != null ? (
              <span className="form-field__adornment form-field__adornment--prefix" aria-hidden>
                {startAdornment}
              </span>
            ) : null}
            {control}
            {endAdornment != null ? (
              <span className="form-field__adornment form-field__adornment--suffix" aria-hidden>
                {endAdornment}
              </span>
            ) : null}
          </div>
        ) : (
          control
        )}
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
