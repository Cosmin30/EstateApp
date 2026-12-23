import { Link } from 'react-router-dom'
import { BedDouble, CalendarDays, MapPin, Maximize2, TrendingDown } from 'lucide-react'
import type { Property } from '../../types/property'
import { PROPERTY_TYPE_LABELS, TRANSACTION_LABELS, formatListingPrice, formatPrice, formatPricePerSqm, roomsLabel } from '../../utils/format'
import { SmartImage } from '../ui/SmartImage'
import { FavoriteButton } from './FavoriteButton'
import { CompareToggle } from './CompareToggle'

export function PropertyCard({ property, highlighted = false, onHover }: { property: Property; highlighted?: boolean; onHover?: (id: string | null) => void }) {
  const p = property
  const drop = p.priceChange?.direction === 'down' ? p.priceChange : null

  return (
    <article
      className={`card motion-card motion-reveal group relative flex flex-col overflow-hidden hover:shadow-lg ${highlighted ? 'ring-2 ring-primary' : ''}`}
      onMouseEnter={() => onHover?.(p._id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <SmartImage src={p.images[0]?.url} alt={p.images[0]?.alt ?? p.title} className="size-full transition-transform duration-300 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-surface/95 px-2.5 py-1 text-xs font-semibold text-primary">{TRANSACTION_LABELS[p.transactionType]}</span>
          {drop && (
            <span className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-1 text-xs font-semibold text-white">
              <TrendingDown className="size-3" aria-hidden /> −{drop.percent}%
            </span>
          )}
        </div>
        <div className="absolute right-3 top-3 z-10">
          <FavoriteButton propertyId={p._id} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xl font-bold text-heading">{formatListingPrice(p)}</p>
          {drop && <p className="text-sm text-muted line-through">{formatPrice(drop.previousPrice, p.currency)}</p>}
        </div>
        <p className="text-xs font-medium text-muted">{formatPricePerSqm(p.pricePerSqm, p.currency)}{p.transactionType === 'rent' ? ' /lună' : ''}</p>
        <h3 className="line-clamp-1 font-semibold">
          <Link to={`/properties/${p._id}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {p.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1 text-sm text-muted">
          <MapPin className="size-4 shrink-0" aria-hidden />
          <span className="truncate">
            {p.address.neighborhood ? `${p.address.neighborhood}, ` : ''}
            {p.address.city}
          </span>
        </p>
        <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-sm text-muted">
          <li className="flex items-center gap-1">
            <BedDouble className="size-4" aria-hidden /> {roomsLabel(p.rooms)}
          </li>
          <li className="flex items-center gap-1">
            <Maximize2 className="size-4" aria-hidden /> {p.area} m²
          </li>
          {p.yearBuilt && (
            <li className="flex items-center gap-1">
              <CalendarDays className="size-4" aria-hidden /> {p.yearBuilt}
            </li>
          )}
        </ul>
        <div className="relative z-10 flex items-center justify-between pt-1">
          <span className="text-xs text-muted">{PROPERTY_TYPE_LABELS[p.propertyType]}</span>
          <CompareToggle property={p} />
        </div>
      </div>
    </article>
  )
}
