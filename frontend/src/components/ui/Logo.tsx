import { Link } from 'react-router-dom'

interface LogoProps {
  inverted?: boolean
  className?: string
}

export function Logo({ inverted = false, className = '' }: LogoProps) {
  const markClasses = inverted
    ? 'bg-white/15 text-white'
    : 'bg-primary text-white'
  const textClasses = inverted ? 'text-white' : 'text-heading'
  const accentClasses = inverted ? 'text-accent' : 'text-primary'

  return (
    <Link
      to="/"
      aria-label="EstateHub – pagina principală"
      className={`inline-flex items-center gap-2.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}
    >
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-control ${markClasses}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <path
            d="M3.75 10.5 12 3.75l8.25 6.75"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M5.75 9.5v9.25h12.5V9.5M9.75 18.75v-5.5h4.5v5.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className={`text-xl font-bold tracking-tight ${textClasses}`}>
        Estate<span className={accentClasses}>Hub</span>
      </span>
    </Link>
  )
}
