import Link from 'next/link'
import { type Property, TX_LABEL, formatPrice, imageUrl, listingPrice } from '@/lib/api'

export function PropertyCard({ p }: { p: Property }) {
  const drop = p.priceChange?.direction === 'down' ? p.priceChange : null
  return (
    <article className="card relative overflow-hidden transition-shadow hover:shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imageUrl(p.images[0]?.url)} alt={p.images[0]?.alt ?? p.title} loading="lazy" className="aspect-[4/3] w-full bg-accent object-cover" />
      <div className="space-y-1.5 p-4">
        <div className="flex gap-2 text-xs font-semibold">
          <span className="rounded-full bg-accent px-2.5 py-1 text-primary">{TX_LABEL[p.transactionType]}</span>
          {drop && <span className="rounded-full bg-success px-2.5 py-1 text-white">−{drop.percent}%</span>}
        </div>
        <p className="text-xl font-bold">
          {listingPrice(p)} {drop && <s className="text-sm font-normal text-muted">{formatPrice(drop.previousPrice, p.currency)}</s>}
        </p>
        <p className="text-xs text-muted">{p.pricePerSqm ? `${formatPrice(p.pricePerSqm, p.currency)}/m²` : ''}</p>
        <h2 className="font-semibold">
          <Link href={`/properties/${p._id}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </h2>
        <p className="text-sm text-muted">
          {[p.address.neighborhood, p.address.city].filter(Boolean).join(', ')} · {p.rooms} {p.rooms === 1 ? 'cameră' : 'camere'} · {p.area} m²
        </p>
      </div>
    </article>
  )
}
