import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { Logo } from '../ui/Logo'

interface NavItem {
  label: string
  to: string
  section: string | null
}

const navItems: NavItem[] = [
  { label: 'Acasă', to: '/', section: null },
  { label: 'Proprietăți', to: '/#proprietati', section: 'proprietati' },
  {
    label: 'Cum funcționează',
    to: '/#cum-functioneaza',
    section: 'cum-functioneaza',
  },
  { label: 'Contact', to: '/#contact', section: 'contact' },
]

export function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  function isActive(section: string | null) {
    if (section === null) {
      return location.pathname === '/' && location.hash === ''
    }

    return location.pathname === '/' && location.hash === `#${section}`
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav
          aria-label="Navigare principală"
          className="hidden items-center gap-1 lg:flex"
        >
          {navItems.map((item) => {
            const active = isActive(item.section)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`rounded-control px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? 'bg-accent/70 text-primary'
                    : 'text-muted hover:bg-background hover:text-heading'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {user ? (
            <>
              <div
                className="flex items-center gap-2 rounded-full border border-line bg-background py-1 pl-1 pr-3"
                title={user.email}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-28 truncate text-sm font-medium text-heading">
                  {user.name.split(' ')[0]}
                </span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="rounded-control border border-line bg-white px-3.5 py-2 text-sm font-semibold text-heading transition hover:border-slate-300 hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Deconectare
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-control px-3.5 py-2 text-sm font-semibold text-primary transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Autentificare
              </Link>
              <Link
                to="/register"
                className="rounded-control bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Creează cont
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Închide meniul' : 'Deschide meniul'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line text-heading transition hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
        >
          {menuOpen ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-line bg-white px-4 py-4 shadow-sm sm:px-6 lg:hidden"
        >
          <nav
            aria-label="Navigare mobilă"
            className="flex flex-col gap-1"
          >
            {navItems.map((item) => {
              const active = isActive(item.section)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-control px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-accent/70 text-primary'
                      : 'text-muted hover:bg-background hover:text-heading'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="mt-4 border-t border-line pt-4">
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-heading">
                      {user.name}
                    </p>
                    <p className="truncate text-xs text-muted">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    closeMenu()
                  }}
                  className="w-full rounded-control border border-line bg-white px-4 py-2.5 text-sm font-semibold text-heading transition hover:bg-background"
                >
                  Deconectare
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="rounded-control border border-line px-4 py-2.5 text-center text-sm font-semibold text-primary transition hover:bg-accent"
                >
                  Autentificare
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="rounded-control bg-primary px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-primary-hover"
                >
                  Creează cont
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
