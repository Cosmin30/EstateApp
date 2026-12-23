import { AuthProvider } from './AuthContext'
import { CompareProvider } from './CompareContext'
import { FavoritesProvider } from './FavoritesContext'
import { ToastProvider } from './ToastContext'

/** Toți providerii globali, în ordinea dependențelor. Necesită un Router deasupra. */
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <FavoritesProvider>
          <CompareProvider>{children}</CompareProvider>
        </FavoritesProvider>
      </AuthProvider>
    </ToastProvider>
  )
}
