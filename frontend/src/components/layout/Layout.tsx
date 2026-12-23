import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Footer } from './Footer'
import { Navbar } from './Navbar'
import { CompareBar } from '../property/CompareBar'

export function Layout() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1))
      if (target) {
            target.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
        return
      }
    }

    window.scrollTo({ top: 0, left: 0 })
  }, [location.key, location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Sari la conținut
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <div key={location.pathname} className="motion-page"><Outlet /></div>
      </main>
      <Footer />
      <CompareBar />
    </div>
  )
}
