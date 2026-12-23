/**
 * Lista de comparare (maximum 3 proprietăți), păstrată în localStorage.
 * Nu necesită cont — funcționează și pentru vizitatori.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Property } from '../types/property'

export const MAX_COMPARE = 3
const STORAGE_KEY = 'estatehub_compare'

export type CompareItem = Pick<Property, '_id' | 'title' | 'images' | 'price' | 'currency' | 'transactionType'>

interface CompareContextValue {
  items: CompareItem[]
  isSelected: (id: string) => boolean
  isFull: boolean
  toggle: (item: CompareItem) => boolean
  remove: (id: string) => void
  clear: () => void
}

const CompareContext = createContext<CompareContextValue | null>(null)

const load = (): CompareItem[] => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.slice(0, MAX_COMPARE) : []
  } catch {
    return []
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  /** Întoarce false dacă lista este plină și elementul nu a putut fi adăugat. */
  const toggle = useCallback(
    (item: CompareItem) => {
      if (items.some((i) => i._id === item._id)) {
        setItems((prev) => prev.filter((i) => i._id !== item._id))
        return true
      }
      if (items.length >= MAX_COMPARE) return false
      const compact: CompareItem = {
        _id: item._id,
        title: item.title,
        images: item.images.slice(0, 1),
        price: item.price,
        currency: item.currency,
        transactionType: item.transactionType,
      }
      setItems((prev) => [...prev, compact])
      return true
    },
    [items],
  )

  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      isSelected: (id) => items.some((i) => i._id === id),
      isFull: items.length >= MAX_COMPARE,
      toggle,
      remove: (id) => setItems((prev) => prev.filter((i) => i._id !== id)),
      clear: () => setItems([]),
    }),
    [items, toggle],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCompare() {
  const ctx = useContext(CompareContext)
  if (!ctx) throw new Error('useCompare trebuie folosit în <CompareProvider>')
  return ctx
}
