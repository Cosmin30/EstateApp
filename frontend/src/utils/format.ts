/** Formatare pentru afișare (funcții pure). */
import type { Property, PropertyType, TransactionType } from '../types/property'

const numberFmt = new Intl.NumberFormat('ro-RO')

export const formatNumber = (value: number) => numberFmt.format(value)

export function formatPrice(value: number, currency = 'EUR') {
  return new Intl.NumberFormat('ro-RO', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
}

/** Prețul afișat pe card: chiria are sufixul „/lună”. */
export const formatListingPrice = (p: Pick<Property, 'price' | 'currency' | 'transactionType'>) =>
  `${formatPrice(p.price, p.currency)}${p.transactionType === 'rent' ? ' /lună' : ''}`

export const formatPricePerSqm = (value: number | null | undefined, currency = 'EUR') =>
  value ? `${formatPrice(value, currency)}/m²` : '—'

export const formatDate = (iso: string | Date) =>
  new Intl.DateTimeFormat('ro-RO', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso))

export const TRANSACTION_LABELS: Record<TransactionType, string> = { sale: 'De vânzare', rent: 'De închiriat' }

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  apartment: 'Apartament',
  house: 'Casă',
  studio: 'Garsonieră',
  land: 'Teren',
  commercial: 'Spațiu comercial',
}

export const roomsLabel = (rooms: number) => (rooms === 1 ? '1 cameră' : `${rooms} camere`)

export const formatAddress = (a: Property['address']) => [a.street, a.neighborhood, a.city].filter(Boolean).join(', ')
