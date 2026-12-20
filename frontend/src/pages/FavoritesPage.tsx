import { Heart, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchFavorites } from '../api/user'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFavorites } from '../context/FavoritesContext'
import { formatDate, formatListingPrice, formatPricePerSqm, roomsLabel } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { LinkButton } from '../components/ui/ActionButton'
import { EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { SmartImage } from '../components/ui/SmartImage'
import { CompareToggle } from '../components/property/CompareToggle'

export function FavoritesPage() {
  useDocumentTitle('Favorite')
  const { ids, remove } = useFavorites()
  const { data, loading, error, reload } = useAsync(() => fetchFavorites(), [])

  // Lista afișată reflectă imediat eliminările (contextul este sursa de adevăr pentru id-uri).
  const items = (data ?? []).filter((f) => ids.has(f.property._id))

  return (
    <div className="container-page py-8">
      <PageHeader title="Proprietăți favorite" subtitle={data ? `${items.length} ${items.length === 1 ? 'proprietate salvată' : 'proprietăți salvate'}` : undefined} />
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nu aveți încă favorite"
          description="Apăsați pe inimioara de pe orice anunț pentru a-l salva aici. Veți fi anunțat dacă prețul scade."
          action={<LinkButton to="/properties">Explorează anunțurile</LinkButton>}
        />
      ) : (
        <ul className="space-y-4">
          {items.map(({ _id, property: p, available, createdAt }) => (
            <li key={_id} className={`card flex flex-col gap-4 overflow-hidden sm:flex-row ${available ? '' : 'opacity-70'}`}>
              <SmartImage src={p.images[0]?.url} alt={p.title} className="aspect-[4/3] w-full sm:aspect-auto sm:h-auto sm:w-56" />
              <div className="flex flex-1 flex-col gap-1 p-4 sm:pl-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    {available ? (
                      <Link to={`/properties/${p._id}`} className="font-semibold hover:text-primary hover:underline">
                        {p.title}
                      </Link>
                    ) : (
                      <p className="font-semibold">{p.title}</p>
                    )}
                    <p className="text-sm text-muted">
                      {p.address.neighborhood ? `${p.address.neighborhood}, ` : ''}
                      {p.address.city} · {roomsLabel(p.rooms)} · {p.area} m²
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{formatListingPrice(p)}</p>
                    <p className="text-xs text-muted">{formatPricePerSqm(p.pricePerSqm, p.currency)}</p>
                  </div>
                </div>
                {!available && <p className="text-sm font-medium text-warning">Anunțul nu mai este disponibil</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
                  <p className="text-xs text-muted">Salvat pe {formatDate(createdAt)}</p>
                  <div className="flex items-center gap-2">
                    {available && <CompareToggle property={p} />}
                    <button onClick={() => remove(p._id)} className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-danger hover:border-danger">
                      <Trash2 className="size-3.5" aria-hidden /> Elimină
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
