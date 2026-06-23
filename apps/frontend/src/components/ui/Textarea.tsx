import { TextareaHTMLAttributes, forwardRef } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  required?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, required, id, className = '', ...props }, ref) => {
    const textareaId = id ?? props.name

    return (
      <div className="flex flex-col gap-2">
        <label htmlFor={textareaId} className="text-sm font-medium">
          {label}
          {required && (
            <span className="ml-1" aria-hidden>
              *
            </span>
          )}
        </label>
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          className={`min-h-[120px] rounded-md border border-border bg-bg px-4 py-3 text-base text-text focus:border-border-strong ${className}`}
          {...props}
        />
        {error && (
          <p id={`${textareaId}-error`} className="text-sm text-error" role="alert">
            {error}
          </p>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
