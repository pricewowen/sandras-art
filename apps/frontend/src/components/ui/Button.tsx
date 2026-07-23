// Shared pill button. Renders as Link when href is set, otherwise a native button.
import Link from 'next/link'
import { ButtonHTMLAttributes, forwardRef } from 'react'

type ButtonVariant = 'primary' | 'secondary'
type ButtonSize = 'compact' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  /** compact = forms/UI (default). lg = homepage and page-bottom marketing CTAs only. */
  size?: ButtonSize
  href?: string
}

const variants: Record<ButtonVariant, string> = {
  primary: 'btn-pill--primary',
  secondary: 'btn-pill--secondary',
}

const sizes: Record<ButtonSize, string> = {
  compact: 'btn-pill--compact',
  lg: 'btn-pill--lg',
}

// Builds the shared btn-pill class string from variant and size tokens.
function buttonClassName(variant: ButtonVariant, size: ButtonSize, className = '') {
  return `btn-pill ${variants[variant]} ${sizes[size]}${className ? ` ${className}` : ''}`
}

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

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    )
  },
)

Button.displayName = 'Button'
