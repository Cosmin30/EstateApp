import { Link } from 'react-router-dom'
import { Logo } from '../ui/Logo'

const exploreLinks = [
  { label: 'Toate proprietățile', to: '/properties' },
  { label: 'Cumpărare', to: '/properties?transactionType=sale' },
  { label: 'Închiriere', to: '/properties?transactionType=rent' },
  { label: 'Compară proprietăți', to: '/compare' },
  { label: 'Calculator credit ipotecar', to: '/mortgage-calculator' },
  { label: 'Despre noi', to: '/about' },
]

const accountLinks = [
  { label: 'Favorite', to: '/favorites' },
  { label: 'Căutări salvate', to: '/saved-searches' },
  { label: 'Autentificare', to: '/login' },
  { label: 'Creează cont', to: '/register' },
  { label: 'Devino agent imobiliar', to: '/register' },
]

export function Footer() {
  return (
    <footer
      id="contact"
      className="scroll-mt-24 border-t border-line bg-heading text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1.1fr]">
          <div>
            <Logo inverted />
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/65">
              EstateHub aduce împreună oamenii și locuințele potrivite:
              anunțuri clare, filtre inteligente și contact direct cu agenții
              imobiliari.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-white/70">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-emerald-400"
              />
              Peste 1.200 de proprietăți active
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Explorare
            </h2>
            <ul className="mt-4 space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Cont
            </h2>
            <ul className="mt-4 space-y-3">
              {accountLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="text-sm text-white/70 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Contact
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                >
                  <path
                    d="M12 21s6.5-5.25 6.5-11a6.5 6.5 0 1 0-13 0c0 5.75 6.5 11 6.5 11Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <circle
                    cx="12"
                    cy="10"
                    r="2.25"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                </svg>
                <Link to="/contact" className="transition hover:text-white">
                  Iași, România · formular de contact
                </Link>
              </li>
              <li className="flex items-start gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                >
                  <rect
                    x="3.75"
                    y="5.5"
                    width="16.5"
                    height="13"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="m4.5 7 7.5 6 7.5-6"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <a
                  href="mailto:contact@estatehub.ro"
                  className="transition hover:text-white"
                >
                  contact@estatehub.ro
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                >
                  <path
                    d="M7.5 4.75h2.2l1.1 3.1-1.5 1.4a12.8 12.8 0 0 0 5.45 5.45l1.4-1.5 3.1 1.1v2.2a2 2 0 0 1-2.2 2A15.4 15.4 0 0 1 5.5 6.95a2 2 0 0 1 2-2.2Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                </svg>
                <a
                  href="tel:+40744123456"
                  className="transition hover:text-white"
                >
                  +40 744 123 456
                </a>
              </li>
              <li className="text-white/50">Luni – Vineri, 09:00 – 18:00</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} EstateHub. Toate drepturile
            rezervate.
          </p>
          <p>Proiect realizat de Teodor &amp; Cosmin</p>
        </div>
      </div>
    </footer>
  )
}
