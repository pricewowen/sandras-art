import Link from 'next/link'
import { ButtonHTMLAttributes, forwardRef } from 'react'

type ButtonVariant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  href?: string
}

const baseClasses = 'btn-pill'

const variants: Record<ButtonVariant, string> = {
  primary: 'btn-pill--primary',
  secondary: 'btn-pill--secondary',
}

function buttonClassName(variant: ButtonVariant, className = '') {
  return `${baseClasses} ${variants[variant]}${className ? ` ${className}` : ''}`
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', href, className = '', children, ...props }, ref) => {
    const classes = buttonClassName(variant, className)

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

export function ButtonLink({
  href,
  variant = 'primary',
  className = '',
  children,
}: {
  href: string
  variant?: ButtonVariant
  className?: string
  children: React.ReactNode
}) {
  return (
    <Link href={href} className={buttonClassName(variant, className)}>
      {children}
    </Link>
  )
}
