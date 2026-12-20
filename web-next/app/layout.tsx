import type { Metadata } from 'next'
import Link from 'next/link'
import { Inter } from 'next/font/google'
import { APP_URL, SITE_URL } from '@/lib/api'
import './globals.css'

const inter = Inter({ subsets: ['latin', 'latin-ext'], variable: '--font-inter' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'EstateHub — Anunțuri imobiliare', template: '%s · EstateHub' },
  description: 'Apartamente și case de vânzare sau de închiriat, cu prețul pe m² calculat pentru fiecare anunț.',
  openGraph: { siteName: 'EstateHub', locale: 'ro_RO', type: 'website' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro" className={inter.variable}>
      <body>
        <header className="border-b border-border bg-surface">
          <div className="container-page flex h-16 items-center justify-between">
            <Link href="/" className="text-lg font-bold">
              EstateHub
            </Link>
            <nav className="flex gap-4 text-sm font-medium text-muted">
              <Link href="/properties?transactionType=sale">Vânzări</Link>
              <Link href="/properties?transactionType=rent">Închirieri</Link>
              <a href={APP_URL} className="text-primary">
                Aplicația completă →
              </a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="mt-16 bg-heading py-8 text-sm text-white/70">
          <div className="container-page">© {new Date().getFullYear()} EstateHub · versiunea Next.js (randare pe server) · date servite de API-ul Express</div>
        </footer>
      </body>
    </html>
  )
}
