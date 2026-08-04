// Shared pill button. Renders as Link when href is set, otherwise a native button.
// Presentational only. Parent forms own submit handlers and API calls.
import Link from 'next/link'
import { ButtonHTMLAttributes, forwardRef } from 'react'

type ButtonVariant = 'primary' | 'secondary'
type ButtonSize = 'compact' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** compact = forms/UI (default). lg = marketing CTAs and admin title-row Add buttons. */
  size?: ButtonSize
  // When set, the control becomes a Next Link with the same pill classes.
  href?: string
}

// CSS token map for filled vs outline pill styles.
const variants: Record<ButtonVariant, string> = {
  primary: 'btn-pill--primary',
  secondary: 'btn-pill--secondary',
}

// CSS token map for form compact vs marketing large sizes.
const sizes: Record<ButtonSize, string> = {
  compact: 'btn-pill--compact',
  lg: 'btn-pill--lg',
}

// Builds the shared btn-pill class string from variant and size tokens.
function buttonClassName(variant: ButtonVariant, size: ButtonSize, className = '') {
  return `btn-pill ${variants[variant]} ${sizes[size]}${className ? ` ${className}` : ''}`
}

/**
 * Pill CTA used across forms and marketing.
 * With href it becomes a Next Link. Without href it stays a native button.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'compact', href, className = '', children, ...props }, ref) => {
    const classes = buttonClassName(variant, size, className)

    // href turns the control into a Next Link with the same pill styling.
    if (href) {
      return (
        <Link href={href} className={classes}>
          {children}
        </Link>
      )
    }

    // Native button path keeps ref and the rest of the button HTML attributes.
    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
