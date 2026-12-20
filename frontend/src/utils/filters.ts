/**
 * Conversii între filtrele de căutare, URL (search params) și parametrii API.
 * URL-ul este sursa de adevăr pentru filtre, ca o căutare să poată fi partajată sau salvată.
 */
import type { PropertyFilters, SortOption } from '../types/property'
import { PROPERTY_TYPE_LABELS, formatNumber } from './format'

export const NUMERIC_KEYS = ['minPrice', 'maxPrice', 'minRooms', 'maxRooms', 'minArea', 'maxArea', 'minYear', 'maxYear'] as const
export const TEXT_KEYS = ['transactionType', 'propertyType', 'city', 'neighborhood', 'q', 'sort'] as const
export const FILTER_KEYS = [...TEXT_KEYS, ...NUMERIC_KEYS] as const

export const SORT_LABELS: Record<SortOption, string> = {
  newest: 'Cele mai noi',
  oldest: 'Cele mai vechi',
  price_asc: 'Preț crescător',
  price_desc: 'Preț descrescător',
  price_sqm_asc: 'Preț/m² crescător',
  price_sqm_desc: 'Preț/m² descrescător',
  area_desc: 'Suprafață descrescătoare',
  area_asc: 'Suprafață crescătoare',
  year_desc: 'Construcție recentă',
}

/** Elimină valorile goale; păstrează doar cheile cunoscute. */
export function toQuery<T extends object>(params: T): Record<string, string | number | boolean> {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && !Number.isNaN(v)),
  ) as Record<string, string | number | boolean>
}

/** Citește filtrele din URL. */
export function filtersFromSearchParams(sp: URLSearchParams): PropertyFilters {
  const filters: Record<string, string | number> = {}
  for (const key of TEXT_KEYS) {
    const value = sp.get(key)
    if (value) filters[key] = value
  }
  for (const key of NUMERIC_KEYS) {
    const raw = sp.get(key)
    if (raw !== null && raw !== '' && Number.isFinite(Number(raw))) filters[key] = Number(raw)
  }
  return filters as PropertyFilters
}

/** Construiește search params din filtre (+ pagină opțională). */
export function filtersToSearchParams(filters: PropertyFilters, page?: number): URLSearchParams {
  const sp = new URLSearchParams()
  for (const key of FILTER_KEYS) {
    const value = filters[key]
    if (value !== undefined && value !== '' && value !== null) sp.set(key, String(value))
  }
  if (page && page > 1) sp.set('page', String(page))
  return sp
}

/** Numărul de filtre active (fără sortare). */
export const countActiveFilters = (f: PropertyFilters) =>
  FILTER_KEYS.filter((k) => k !== 'sort' && f[k] !== undefined && f[k] !== '').length

const range = (min: number | undefined, max: number | undefined, unit = '') => {
  if (min !== undefined && max !== undefined) return min === max ? `${formatNumber(min)}${unit}` : `${formatNumber(min)}–${formatNumber(max)}${unit}`
  if (min !== undefined) return `min. ${formatNumber(min)}${unit}`
  if (max !== undefined) return `max. ${formatNumber(max)}${unit}`
  return null
}

/** Descriere lizibilă a filtrelor, folosită la căutările salvate. */
export function describeFilters(f: PropertyFilters): string[] {
  const parts: (string | null)[] = [
    f.transactionType ? (f.transactionType === 'sale' ? 'Vânzare' : 'Închiriere') : null,
    f.propertyType ? PROPERTY_TYPE_LABELS[f.propertyType] : null,
    f.city ? `${f.city}${f.neighborhood ? ` · ${f.neighborhood}` : ''}` : f.neighborhood ?? null,
    f.q ? `„${f.q}”` : null,
    range(f.minPrice, f.maxPrice, ' €') && `Preț ${range(f.minPrice, f.maxPrice, ' €')}`,
    range(f.minRooms, f.maxRooms) && `Camere ${range(f.minRooms, f.maxRooms)}`,
    range(f.minArea, f.maxArea, ' m²') && `Suprafață ${range(f.minArea, f.maxArea, ' m²')}`,
    range(f.minYear, f.maxYear) && `An ${range(f.minYear, f.maxYear)}`,
  ]
  const result = parts.filter((p): p is string => Boolean(p))
  return result.length ? result : ['Toate anunțurile']
}

/** Validarea filtrelor pe client — reflectă regulile de pe server (min ≤ max, valori pozitive). */
export function validateFilters(f: PropertyFilters): Partial<Record<keyof PropertyFilters, string>> {
  const errors: Partial<Record<keyof PropertyFilters, string>> = {}
  const pairs = [
    ['minPrice', 'maxPrice', 'Prețul minim'],
    ['minRooms', 'maxRooms', 'Numărul minim de camere'],
    ['minArea', 'maxArea', 'Suprafața minimă'],
    ['minYear', 'maxYear', 'Anul minim'],
  ] as const
  for (const [min, max, label] of pairs) {
    const a = f[min]
    const b = f[max]
    if (a !== undefined && a < 0) errors[min] = 'Valoarea nu poate fi negativă'
    if (b !== undefined && b < 0) errors[max] = 'Valoarea nu poate fi negativă'
    if (a !== undefined && b !== undefined && a > b) errors[min] = `${label} nu poate depăși maximul`
  }
  if (f.minRooms !== undefined && f.minRooms < 1) errors.minRooms = 'Minimum 1 cameră'
  return errors
}
