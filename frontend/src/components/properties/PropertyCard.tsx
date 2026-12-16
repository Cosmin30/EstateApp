import {
  propertyTypeLabels,
  transactionLabels,
} from '../../data/demoProperties'
import type { DemoProperty } from '../../data/demoProperties'

function formatPrice(property: DemoProperty) {
  const amount = new Intl.NumberFormat('ro-RO').format(property.price)
  return property.transaction === 'rent'
    ? `${amount} € / lună`
    : `${amount} €`
}

function formatPricePerSqm(property: DemoProperty) {
  const pricePerSqm = Math.round(property.price / property.area)
  const amount = new Intl.NumberFormat('ro-RO').format(pricePerSqm)
  return property.transaction === 'rent'
    ? `${amount} €/m²/lună`
    : `${amount} €/m²`
}

function roomsLabel(rooms: number) {
  if (rooms === 1) return '1 cameră'
  return `${rooms} camere`
}

interface PropertyCardProps {
  property: DemoProperty
}

export function PropertyCard({ property }: PropertyCardProps) {
  return (
    <article className="group overflow-hidden rounded-card border border-line bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden bg-slate-100">
        <img
          src={property.image}
          alt={`${property.title} – ${property.neighborhood}, ${property.city}`}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-heading/35 via-transparent to-transparent opacity-70"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
          {transactionLabels[property.transaction]}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xl font-bold tracking-tight text-heading sm:text-2xl">
              {formatPrice(property)}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {formatPricePerSqm(property)}
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-accent/60 px-2.5 py-1 text-xs font-medium text-primary">
            {propertyTypeLabels[property.propertyType]}
          </span>
        </div>

        <h3 className="mt-3 text-base font-semibold leading-snug text-heading">
          {property.title}
        </h3>

        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-primary"
          >
            <path
              d="M12 21s6.5-5.25 6.5-11a6.5 6.5 0 1 0-13 0c0 5.75 6.5 11 6.5 11Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <circle
              cx="12"
              cy="10"
              r="2.25"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
          {property.neighborhood}, {property.city}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-line pt-4 text-sm text-muted">
          <span>{roomsLabel(property.rooms)}</span>
          <span aria-hidden="true" className="text-slate-300">
            •
          </span>
          <span>{property.area} m²</span>
          <span aria-hidden="true" className="text-slate-300">
            •
          </span>
          <span>An construcție {property.constructionYear}</span>
        </div>
      </div>
    </article>
  )
}
