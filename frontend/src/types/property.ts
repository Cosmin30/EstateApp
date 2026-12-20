/** Tipurile datelor primite de la API-ul EstateHub. */

export type TransactionType = 'sale' | 'rent'
export type PropertyType = 'apartment' | 'house' | 'studio' | 'land' | 'commercial'

export interface PropertyImage {
  url: string
  alt?: string
}

export interface Address {
  city: string
  neighborhood?: string
  street?: string
}

export interface PriceChange {
  previousPrice: number
  changedAt: string
  direction: 'up' | 'down'
  percent: number
}

export interface Agent {
  _id: string
  name: string
  email?: string
  phone?: string
  agency?: string
  avatarUrl?: string
}

export interface Property {
  _id: string
  title: string
  description?: string
  transactionType: TransactionType
  propertyType: PropertyType
  price: number
  currency: string
  rooms: number
  bathrooms?: number
  area: number
  pricePerSqm: number | null
  yearBuilt?: number
  floor?: number
  totalFloors?: number
  address: Address
  location: { type: 'Point'; coordinates: [number, number] }
  images: PropertyImage[]
  features?: string[]
  featured?: boolean
  status?: 'draft' | 'published' | 'archived'
  publishedAt?: string
  agent?: Agent | string
  priceHistory?: { price: number; changedAt: string }[]
  priceChange?: PriceChange | null
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

/** Filtrele de căutare — aceleași nume ca parametrii de query ai API-ului. */
export interface PropertyFilters {
  transactionType?: TransactionType
  propertyType?: PropertyType
  city?: string
  neighborhood?: string
  q?: string
  minPrice?: number
  maxPrice?: number
  minRooms?: number
  maxRooms?: number
  minArea?: number
  maxArea?: number
  minYear?: number
  maxYear?: number
  sort?: SortOption
}

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'price_asc'
  | 'price_desc'
  | 'area_asc'
  | 'area_desc'
  | 'price_sqm_asc'
  | 'price_sqm_desc'
  | 'year_desc'

export interface Facets {
  cities: { city: string; count: number; neighborhoods: string[] }[]
  ranges: Partial<Record<'minPrice' | 'maxPrice' | 'minArea' | 'maxArea' | 'minYear' | 'maxYear' | 'total', number>>
}

export interface FavoriteItem {
  _id: string
  createdAt: string
  available: boolean
  property: Property
}

export interface SavedSearch {
  _id: string
  name: string
  filters: PropertyFilters
  alertsEnabled: boolean
  resultCount?: number
  lastUsedAt?: string
  createdAt: string
}

export interface AppNotification {
  _id: string
  type: 'price_drop'
  title: string
  message: string
  read: boolean
  createdAt: string
  property?: Pick<Property, '_id' | 'title' | 'images' | 'address'> | null
  data?: { oldPrice: number; newPrice: number; dropPercent: number; reason: 'favorite' | 'saved_search' }
}


export interface ApiList<T> {
  success: true
  data: T[]
  pagination: Pagination
}
