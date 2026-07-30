'use client'

// Compact AI desk control. Yellow pill + sparkle icon so assist actions read as AI, not normal CTAs.
// Parents own the draft flow. This button only triggers fetch or Apply. It never saves by itself.
// AI drafts stay in local preview until the parent Apply handler copies them into form fields.
// tone default is outline yellow. filled is solid AI primary used for Apply actions.
import { ButtonHTMLAttributes } from 'react'

type AiAssistButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  busy?: boolean
  busyLabel?: string
  tone?: 'default' | 'filled'
  // Hide sparkle for secondary actions like Dismiss inside an AI card.
  showIcon?: boolean
}

export default function AiAssistButton({
  busy = false,
  busyLabel = 'AI thinking…',
  tone = 'default',
  showIcon = true,
  children,
  className = '',
  disabled,
  type = 'button',
  ...props
}: AiAssistButtonProps) {
  const toneClass = tone === 'filled' ? ' btn-pill--ai-filled' : ''
  return (
    <button
      type={type}
      className={`btn-pill btn-pill--compact btn-pill--ai${toneClass}${className ? ` ${className}` : ''}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {showIcon ? (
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
      ) : null}
      <span>{busy ? busyLabel : children}</span>
    </button>
  )
}
