/**
 * Favoritele utilizatorului autentificat, partajate în toată aplicația
 * (inimioarele din carduri, pagina de detalii și pagina /favorites).
 * Actualizare optimistă: interfața se schimbă imediat, iar la eroare revine.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { addFavorite, fetchFavoriteIds, removeFavorite } from '../api/user'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useToast } from './ToastContext'

interface FavoritesContextValue {
  ids: Set<string>
  isFavorite: (id: string) => boolean
  toggle: (id: string) => Promise<void>
  remove: (id: string) => Promise<void>
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null)
const EMPTY_IDS: Set<string> = new Set()

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [ids, setIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    fetchFavoriteIds()
      .then((list) => !cancelled && setIds(new Set(list)))
      .catch(() => !cancelled && setIds(new Set()))
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  // După deconectare nu se afișează favoritele contului anterior.
  const visibleIds = isAuthenticated ? ids : EMPTY_IDS

  const update = (id: string, add: boolean) =>
    setIds((prev) => {
      const next = new Set(prev)
      if (add) next.add(id)
      else next.delete(id)
      return next
    })

  const remove = useCallback(
    async (id: string) => {
      update(id, false)
      try {
        await removeFavorite(id)
        toast.show('Eliminat de la favorite')
      } catch (err) {
        update(id, true)
        toast.show(getErrorMessage(err), 'error')
      }
    },
    [toast],
  )

  const toggle = useCallback(
    async (id: string) => {
      if (!isAuthenticated) {
        // aceeași convenție ca pagina de login: revenire prin state.from
        navigate('/login', { state: { from: location.pathname + location.search } })
        return
      }
      if (visibleIds.has(id)) return remove(id)
      update(id, true)
      try {
        await addFavorite(id)
        toast.show('Adăugat la favorite', 'success')
      } catch (err) {
        update(id, false)
        toast.show(getErrorMessage(err), 'error')
      }
    },
    [visibleIds, isAuthenticated, navigate, location, remove, toast],
  )

  const value = useMemo(
    () => ({ ids: visibleIds, isFavorite: (id: string) => visibleIds.has(id), toggle, remove }),
    [visibleIds, toggle, remove],
  )
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites trebuie folosit în <FavoritesProvider>')
  return ctx
}
