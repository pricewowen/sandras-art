'use client'

import { InputHTMLAttributes, forwardRef, useState } from 'react'

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  required?: boolean
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ label, error, required, id, className = '', ...props }, ref) => {
    const inputId = id ?? props.name ?? 'password'
    const [visible, setVisible] = useState(false)
    const errorId = `${inputId}-error`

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
        <div className="form-field__password-wrap">
          <input
            ref={ref}
            id={inputId}
            type={visible ? 'text' : 'password'}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className={`field-control form-field__input form-field__input--password ${
              error ? 'field-control--invalid' : ''
            } ${className}`}
            {...props}
          />
          <button
            type="button"
            className="form-field__toggle field-control"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
            onClick={() => setVisible((show) => !show)}
          >
            {visible ? 'Hide' : 'Show'}
          </button>
        </div>
        {error ? (
          <p id={errorId} className="form-field-error" aria-live="polite">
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

PasswordInput.displayName = 'PasswordInput'
