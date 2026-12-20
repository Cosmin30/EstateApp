/**
 * Acces la API-ul Express de pe server (Server Components).
 * Aceleași endpoint-uri ca aplicația React — Next.js nu are bază de date proprie.
 */
export const API_URL = process.env.API_URL ?? 'http://localhost:5000/api'
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:5173'

export interface Property {
  _id: string
  title: string
  description?: string
  transactionType: 'sale' | 'rent'
  propertyType: string
  price: number
  currency: string
  rooms: number
  bathrooms?: number
  area: number
  pricePerSqm: number | null
  yearBuilt?: number
  floor?: number
  address: { city: string; neighborhood?: string; street?: string }
  location: { coordinates: [number, number] }
  images: { url: string; alt?: string }[]
  features?: string[]
  publishedAt?: string
  updatedAt?: string
  agent?: { name: string; phone?: string; agency?: string }
  priceHistory?: { price: number; changedAt: string }[]
  priceChange?: { previousPrice: number; percent: number; direction: 'up' | 'down' } | null
}

export interface ListResponse {
  data: Property[]
  pagination: { page: number; limit: number; total: number; totalPages: number }
}

export class NotFoundError extends Error {}

async function request<T>(path: string, revalidate = 60): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate } })
  if (res.status === 404 || res.status === 400) throw new NotFoundError(path)
  if (!res.ok) throw new Error(`API ${res.status} pentru ${path}`)
  return res.json() as Promise<T>
}

/** Parametrii de căutare acceptați (aceiași ca în SPA și API). */
export const FILTER_KEYS = ['transactionType', 'propertyType', 'city', 'neighborhood', 'minPrice', 'maxPrice', 'minRooms', 'maxRooms', 'minArea', 'maxArea', 'minYear', 'maxYear', 'sort', 'page'] as const

export function pickFilters(sp: Record<string, string | string[] | undefined>) {
  const out = new URLSearchParams()
  for (const k of FILTER_KEYS) {
    const v = sp[k]
    if (typeof v === 'string' && v !== '') out.set(k, v)
  }
  return out
}

export const getProperties = (query: URLSearchParams) => request<ListResponse>(`/properties?${query}`)
export const getProperty = async (id: string) => (await request<{ data: Property }>(`/properties/${id}`)).data
export const getFacets = async () =>
  (await request<{ data: { cities: { city: string; count: number; neighborhoods: string[] }[] } }>('/properties/facets', 300)).data

export const formatPrice = (v: number, currency = 'EUR') =>
  new Intl.NumberFormat('ro-RO', { style: 'currency', currency, maximumFractionDigits: 0 }).format(v)
export const listingPrice = (p: Pick<Property, 'price' | 'currency' | 'transactionType'>) =>
  `${formatPrice(p.price, p.currency)}${p.transactionType === 'rent' ? ' /lună' : ''}`
/** Fotografiile cu cale relativă (ex. /images/...) sunt servite de aplicația React. */
export const imageUrl = (url?: string) => (url?.startsWith('/') ? `${APP_URL}${url}` : url)

export const TX_LABEL = { sale: 'De vânzare', rent: 'De închiriat' } as const
