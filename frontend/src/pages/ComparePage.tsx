/**
 * Comparare (provocare): până la 3 proprietăți una lângă alta.
 * Cea mai bună valoare pe fiecare rând comparabil este evidențiată.
 */
import { Link } from 'react-router-dom'
import { Check, GitCompareArrows, X } from 'lucide-react'
import { fetchCompare } from '../api/properties'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { MAX_COMPARE, useCompare } from '../context/CompareContext'
import type { Agent, Property } from '../types/property'
import { PROPERTY_TYPE_LABELS, TRANSACTION_LABELS, formatListingPrice, formatPricePerSqm } from '../utils/format'
import { bestIndexes } from '../utils/compare'
import { PageHeader } from '../components/ui/PageHeader'
import { LinkButton } from '../components/ui/ActionButton'
import { EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { SmartImage } from '../components/ui/SmartImage'

type Row = {
  label: string
  value: (p: Property) => React.ReactNode
  /** Valoare numerică pentru evidențierea celei mai bune; `best` indică direcția. */
  score?: (p: Property) => number | undefined
  best?: 'min' | 'max'
}

const ROWS: Row[] = [
  { label: 'Preț', value: formatListingPrice, score: (p) => p.price, best: 'min' },
  { label: 'Preț pe m²', value: (p) => formatPricePerSqm(p.pricePerSqm, p.currency), score: (p) => p.pricePerSqm ?? undefined, best: 'min' },
  { label: 'Tranzacție', value: (p) => TRANSACTION_LABELS[p.transactionType] },
  { label: 'Tip', value: (p) => PROPERTY_TYPE_LABELS[p.propertyType] },
  { label: 'Oraș / cartier', value: (p) => [p.address.city, p.address.neighborhood].filter(Boolean).join(' · ') },
  { label: 'Suprafață', value: (p) => `${p.area} m²`, score: (p) => p.area, best: 'max' },
  { label: 'Camere', value: (p) => p.rooms, score: (p) => p.rooms, best: 'max' },
  { label: 'Băi', value: (p) => p.bathrooms ?? '—', score: (p) => p.bathrooms, best: 'max' },
  { label: 'An construcție', value: (p) => p.yearBuilt ?? '—', score: (p) => p.yearBuilt, best: 'max' },
  { label: 'Etaj', value: (p) => (p.floor === undefined ? '—' : p.floor === 0 ? 'Parter' : `${p.floor}${p.totalFloors ? ` / ${p.totalFloors}` : ''}`) },
  { label: 'Agent', value: (p) => (typeof p.agent === 'object' ? (p.agent as Agent).name : '—') },
]


export function ComparePage() {
  useDocumentTitle('Comparare')
  const { items: selected, remove, clear } = useCompare()
  const ids = selected.map((s) => s._id)
  const { data, loading, error, reload } = useAsync((s) => (ids.length ? fetchCompare(ids, s) : Promise.resolve({ data: [], missing: [] })), [ids.join(',')])

  const properties = data?.data ?? []
  const allFeatures = [...new Set(properties.flatMap((p) => p.features ?? []))].sort((a, b) => a.localeCompare(b, 'ro'))

  return (
    <div className="container-page py-8">
      <PageHeader
        title="Compară proprietăți"
        subtitle={`Selectați până la ${MAX_COMPARE} proprietăți din listă pentru a le vedea una lângă alta.`}
        actions={
          selected.length > 0 && (
            <button onClick={clear} className="text-sm font-medium text-muted hover:text-heading">
              Golește lista
            </button>
          )
        }
      />
      {!ids.length ? (
        <EmptyState
          icon={GitCompareArrows}
          title="Nicio proprietate selectată"
          description="Apăsați „Compară” pe cardurile anunțurilor pentru a le adăuga aici."
          action={<LinkButton to="/properties">Alege proprietăți</LinkButton>}
        />
      ) : loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          {data && data.missing.length > 0 && (
            <p role="status" className="mb-4 rounded-control border border-warning/30 bg-warning/5 px-4 py-3 text-sm text-warning">
              {data.missing.length === 1 ? 'O proprietate nu mai este disponibilă' : `${data.missing.length} proprietăți nu mai sunt disponibile`} și a fost ignorată.
            </p>
          )}
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed border-collapse text-sm">
              <caption className="sr-only">Comparație între proprietățile selectate</caption>
              <colgroup>
                <col className="w-44" />
                {Array.from({ length: MAX_COMPARE }, (_, i) => (
                  <col key={i} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className="p-4 text-left align-bottom text-xs font-medium uppercase tracking-wide text-muted">
                    Proprietate
                  </th>
                  {properties.map((p) => (
                    <th key={p._id} scope="col" className="p-4 text-left align-top font-normal">
                      <div className="relative">
                        <SmartImage src={p.images[0]?.url} alt={p.title} className="aspect-[4/3] w-full rounded-control" />
                        <button onClick={() => remove(p._id)} className="absolute right-2 top-2 rounded-full bg-surface/95 p-1 shadow hover:text-danger" aria-label={`Scoate ${p.title} din comparare`}>
                          <X className="size-4" />
                        </button>
                      </div>
                      <Link to={`/properties/${p._id}`} className="mt-3 block font-semibold text-heading hover:text-primary hover:underline">
                        {p.title}
                      </Link>
                    </th>
                  ))}
                  {Array.from({ length: MAX_COMPARE - properties.length }, (_, i) => (
                    <th key={`empty-${i}`} scope="col" className="p-4 align-middle">
                      <Link to="/properties" className="flex aspect-[4/3] items-center justify-center rounded-control border-2 border-dashed border-line text-sm font-medium text-muted hover:border-primary hover:text-primary">
                        + Adaugă
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => {
                  const best = row.score && row.best ? bestIndexes(properties.map(row.score), row.best) : []
                  return (
                    <tr key={row.label} className="border-t border-line">
                      <th scope="row" className="p-4 text-left font-medium text-muted">
                        {row.label}
                      </th>
                      {properties.map((p, i) => (
                        <td key={p._id} className={`p-4 ${best.includes(i) ? 'font-semibold text-success' : ''}`}>
                          {row.value(p)}
                          {best.includes(i) && <span className="sr-only"> (cea mai bună valoare)</span>}
                        </td>
                      ))}
                      {Array.from({ length: MAX_COMPARE - properties.length }, (_, i) => (
                        <td key={i} />
                      ))}
                    </tr>
                  )
                })}
                {allFeatures.map((f) => (
                  <tr key={f} className="border-t border-line">
                    <th scope="row" className="p-4 text-left font-medium text-muted">
                      {f}
                    </th>
                    {properties.map((p) => (
                      <td key={p._id} className="p-4">
                        {p.features?.includes(f) ? <Check className="size-4 text-success" aria-label="Da" /> : <X className="size-4 text-line" aria-label="Nu" />}
                      </td>
                    ))}
                    {Array.from({ length: MAX_COMPARE - properties.length }, (_, i) => (
                      <td key={i} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted">Valorile evidențiate cu verde sunt cele mai avantajoase pe fiecare rând.</p>
        </>
      )}
    </div>
  )
}
