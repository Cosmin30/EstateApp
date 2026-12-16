import type { ReactNode } from 'react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-accent/70 blur-3xl" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_0.8px,transparent_0.8px)] [background-size:22px_22px] opacity-35" />
      </div>

      <div className="w-full max-w-md">
        <div className="rounded-card border border-line bg-surface p-6 shadow-[0_24px_70px_-32px_rgba(12,32,49,0.35)] sm:p-9">
          <div className="mb-7 text-center">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-6 w-6"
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
            <h1 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
              {title}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              {subtitle}
            </p>
          </div>

          {children}
        </div>

        {footer && (
          <div className="mt-6 text-center text-sm text-muted">{footer}</div>
        )}
      </div>
    </section>
  )
}
