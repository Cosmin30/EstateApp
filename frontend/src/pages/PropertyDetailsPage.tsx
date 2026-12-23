/** Detaliile unei proprietăți: galerie, caracteristici, preț/m², hartă, istoric preț, contact agent. */
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Bath, BedDouble, Building2, CalendarDays, Calculator, Check, Layers, MapPin, Maximize2, Phone, Share2, Tag, TrendingDown } from 'lucide-react'
import { fetchProperty, fetchSimilar } from '../api/properties'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../context/ToastContext'
import type { Agent } from '../types/property'
import { PROPERTY_TYPE_LABELS, TRANSACTION_LABELS, formatAddress, formatDate, formatListingPrice, formatPrice, formatPricePerSqm, roomsLabel } from '../utils/format'
import { calculateMortgage } from '../utils/mortgage'
import { Gallery } from '../components/property/Gallery'
import { FavoriteButton } from '../components/property/FavoriteButton'
import { CompareToggle } from '../components/property/CompareToggle'
import { ContactAgentForm } from '../components/property/ContactAgentForm'
import { RequestViewing } from '../components/property/RequestViewing'
import { PriceHistoryChart } from '../components/property/PriceHistoryChart'
import { PropertyCard } from '../components/property/PropertyCard'
import { LazyMap } from '../components/map/LazyMap'
import { LinkButton } from '../components/ui/ActionButton'
import { ErrorState, Spinner } from '../components/ui/States'
import { NotFoundPage } from './NotFoundPage'

export function PropertyDetailsPage() {
  const { id = '' } = useParams()
  const toast = useToast()
  const { data: p, loading, error, reload } = useAsync((s) => fetchProperty(id, s), [id])
  const similar = useAsync((s) => fetchSimilar(id, s), [id])
  useDocumentTitle(p?.title ?? 'Proprietate')

  if (loading) return <Spinner label="Se încarcă proprietatea…" />
  if (error) {
    if (/nu a fost găsită|invalid/i.test(error)) return <NotFoundPage title="Proprietatea nu a fost găsită" text="Anunțul a fost arhivat sau nu există." />
    return (
      <div className="container-page py-10">
        <ErrorState message={error} onRetry={reload} />
      </div>
    )
  }
  if (!p) return null

  const agent = typeof p.agent === 'object' ? (p.agent as Agent) : undefined
  const drop = p.priceChange?.direction === 'down' ? p.priceChange : null
  const estimate = p.transactionType === 'sale' ? calculateMortgage({ price: p.price, downPayment: p.price * 0.15, annualRate: 6.5, years: 30 }) : null

  const facts = [
    { icon: Tag, label: 'Tip', value: PROPERTY_TYPE_LABELS[p.propertyType] },
    { icon: BedDouble, label: 'Camere', value: roomsLabel(p.rooms) },
    { icon: Bath, label: 'Băi', value: p.bathrooms ?? '—' },
    { icon: Maximize2, label: 'Suprafață utilă', value: `${p.area} m²` },
    { icon: CalendarDays, label: 'An construcție', value: p.yearBuilt ?? '—' },
    { icon: Layers, label: 'Etaj', value: p.floor === undefined ? '—' : p.floor === 0 ? `Parter${p.totalFloors ? ` / ${p.totalFloors}` : ''}` : `${p.floor}${p.totalFloors ? ` / ${p.totalFloors}` : ''}` },
  ]

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.show('Linkul a fost copiat', 'success')
    } catch {
      toast.show('Nu am putut copia linkul', 'error')
    }
  }

  return (
    <div className="container-page py-8">
      <Link to="/properties" className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Înapoi la anunțuri
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">{TRANSACTION_LABELS[p.transactionType]}</span>
            {p.featured && <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">Recomandat</span>}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{p.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-muted">
            <MapPin className="size-4" aria-hidden /> {formatAddress(p.address)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <FavoriteButton propertyId={p._id} variant="full" />
          <CompareToggle property={p} variant="full" />
          <button onClick={share} className="inline-flex h-10 items-center gap-2 rounded-control border border-line bg-surface px-4 text-sm font-medium hover:border-primary hover:text-primary">
            <Share2 className="size-4" aria-hidden /> Distribuie
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-8">
          <Gallery images={p.images} title={p.title} />

          <section className="card p-6" aria-labelledby="facts-title">
            <h2 id="facts-title" className="mb-4 text-lg font-semibold">
              Caracteristici
            </h2>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="rounded-control bg-accent p-2">
                    <Icon className="size-5 text-primary" aria-hidden />
                  </span>
                  <div>
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {p.features && p.features.length > 0 && (
              <>
                <h3 className="mb-3 mt-6 font-semibold">Dotări</h3>
                <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="size-4 text-success" aria-hidden /> {f}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {p.description && (
            <section className="card p-6" aria-labelledby="desc-title">
              <h2 id="desc-title" className="mb-3 text-lg font-semibold">
                Descriere
              </h2>
              <p className="whitespace-pre-line leading-relaxed text-muted">{p.description}</p>
            </section>
          )}

          <section className="card p-6" aria-labelledby="map-title">
            <h2 id="map-title" className="mb-3 text-lg font-semibold">
              Amplasare
            </h2>
            <LazyMap properties={[p]} cluster={false} className="h-[340px]" />
            <p className="mt-2 text-sm text-muted">{formatAddress(p.address)}</p>
          </section>

          {p.priceHistory && p.priceHistory.length > 0 && (
            <section className="card p-6">
              <PriceHistoryChart history={p.priceHistory} currency={p.currency} />
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <p className="text-3xl font-bold">{formatListingPrice(p)}</p>
            {drop && (
              <p className="mt-1 flex items-center gap-1 text-sm font-medium text-success">
                <TrendingDown className="size-4" aria-hidden /> Redus cu {drop.percent}% (de la {formatPrice(drop.previousPrice, p.currency)}) pe {formatDate(drop.changedAt)}
              </p>
            )}
            <p className="mt-2 text-sm text-muted">
              Preț pe m²: <strong className="text-heading">{formatPricePerSqm(p.pricePerSqm, p.currency)}</strong>
              {p.transactionType === 'rent' ? ' /lună' : ''}
            </p>
            {estimate && (
              <div className="mt-4 rounded-control bg-accent/60 p-3 text-sm">
                <p className="flex items-center gap-2 font-medium">
                  <Calculator className="size-4 text-primary" aria-hidden />
                  Rată estimată: {formatPrice(estimate.monthlyPayment, p.currency)}/lună
                </p>
                <p className="mt-1 text-xs text-muted">Avans 15%, dobândă 6,5%, 30 de ani.</p>
                <Link to={`/mortgage-calculator?price=${p.price}`} className="mt-2 inline-block text-xs font-semibold text-primary hover:underline">
                  Personalizează calculul →
                </Link>
              </div>
            )}
          </div>

          <div className="card p-6" id="contact">
            {agent && (
              <div className="mb-5 flex items-center gap-3 border-b border-line pb-5">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-lg font-semibold text-white">
                  {agent.name
                    .split(' ')
                    .map((s) => s[0])
                    .join('')
                    .slice(0, 2)}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">{agent.name}</p>
                  {agent.agency && (
                    <p className="flex items-center gap-1 text-sm text-muted">
                      <Building2 className="size-3.5" aria-hidden /> {agent.agency}
                    </p>
                  )}
                  {agent.phone && (
                    <a href={`tel:${agent.phone.replace(/\s/g, '')}`} className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                      <Phone className="size-3.5" aria-hidden /> {agent.phone}
                    </a>
                  )}
                </div>
              </div>
            )}
            <h2 className="mb-3 font-semibold">Contactează agentul</h2>
            <ContactAgentForm propertyId={p._id} propertyTitle={p.title} />
          </div>
          <RequestViewing key={p._id} propertyId={p._id} />
        </aside>
      </div>

      {similar.data && similar.data.length > 0 && (
        <section className="mt-14" aria-labelledby="similar-title">
          <div className="mb-6 flex items-end justify-between">
            <h2 id="similar-title" className="text-2xl font-bold tracking-tight">
              Proprietăți similare în {p.address.city}
            </h2>
            <LinkButton to={`/properties?city=${encodeURIComponent(p.address.city)}&transactionType=${p.transactionType}`} variant="ghost" size="sm">
              Vezi toate
            </LinkButton>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {similar.data.map((s) => (
              <PropertyCard key={s._id} property={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
