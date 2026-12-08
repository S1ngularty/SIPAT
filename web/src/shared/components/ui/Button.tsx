import type { ReactNode } from 'react'
import './Button.css'

type ButtonVariant = 'primary' | 'secondary' | 'text' | 'light'

type ButtonProps = {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  withArrow?: boolean
  className?: string
  onClick?: () => void
}

export function Button({
  href,
  children,
  variant = 'primary',
  withArrow = false,
  className = '',
  onClick,
}: ButtonProps) {
  return (
    <a
      href={href}
      className={`btn btn--${variant} ${className}`.trim()}
      onClick={onClick}
    >
      <span>{children}</span>
      {withArrow && (
        <svg
          className="btn__arrow"
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M2 8h11M9 3.5 13.5 8 9 12.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </a>
  )
}
