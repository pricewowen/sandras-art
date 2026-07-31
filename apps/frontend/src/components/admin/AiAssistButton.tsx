'use client'

// Compact AI desk control. Yellow pill + sparkle icon so assist actions read as AI, not normal CTAs.
import { ButtonHTMLAttributes } from 'react'

type AiAssistButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean
  busyLabel?: string
}

export default function AiAssistButton({
  busy = false,
  busyLabel = 'AI thinking…',
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: AiAssistButtonProps) {
  return (
    <button
      type={type}
      className={`btn-pill btn-pill--compact btn-pill--ai${className ? ` ${className}` : ''}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      <span className="btn-pill--ai__icon" aria-hidden>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
          <path
            d="M8 1.5l1.2 3.6L13 6.3l-3.8 1.2L8 11.1 6.8 7.5 3 6.3l3.8-1.2L8 1.5z"
            fill="currentColor"
          />
          <path
            d="M12.5 9.5l.6 1.8 1.9.6-1.9.6-.6 1.8-.6-1.8-1.9-.6 1.9-.6.6-1.8z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span>{busy ? busyLabel : children}</span>
    </button>
  )
}
