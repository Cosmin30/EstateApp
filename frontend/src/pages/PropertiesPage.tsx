/**
 * Lista anunțurilor: filtre complete, sortare, paginare și număr de rezultate — toate pe server.
 * Filtrele sunt păstrate în URL (pot fi partajate, salvate și refolosite).
 */
import { useMemo, useState } from 'react'
import type { Bounds } from '../components/map/PropertyMap'
import { useSearchParams } from 'react-router-dom'
import { BookmarkPlus, LayoutGrid, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react'
import { fetchFacets, fetchProperties } from '../api/properties'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAuth } from '../hooks/useAuth'
import type { PropertyFilters, SortOption } from '../types/property'
import { SORT_LABELS, countActiveFilters, describeFilters, filtersFromSearchParams, filtersToSearchParams } from '../utils/filters'
import { formatNumber } from '../utils/format'
import { FiltersPanel } from '../components/property/FiltersPanel'
import { PropertyCard } from '../components/property/PropertyCard'
import { SaveSearchDialog } from '../components/property/SaveSearchDialog'
import { LazyMap } from '../components/map/LazyMap'
import { ActionButton } from '../components/ui/ActionButton'
import { CardSkeleton, EmptyState, ErrorState } from '../components/ui/States'
import { Pagination } from '../components/ui/Pagination'

const PAGE_SIZE = 12

export function PropertiesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams])
  const page = Math.max(1, Number(searchParams.get('page')) || 1)
  const view = searchParams.get('view') === 'map' ? 'map' : 'list'
  const [showFilters, setShowFilters] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [visibleBounds, setVisibleBounds] = useState<Bounds | null>(null)
  const [searchBounds, setSearchBounds] = useState<Bounds | null>(null)

  useDocumentTitle(filters.transactionType === 'rent' ? 'Proprietăți de închiriat' : filters.transactionType === 'sale' ? 'Proprietăți de vânzare' : 'Anunțuri')

  const facets = useAsync((s) => fetchFacets(s), [])
  const key = searchParams.toString()
  const result = useAsync((s) => fetchProperties({ ...filters, ...(view === 'map' ? searchBounds : null), page, limit: PAGE_SIZE }, s), [key, searchBounds, view])

  const update = (next: PropertyFilters, nextPage = 1) => {
    if (nextPage === 1) setSearchBounds(null)
    const sp = filtersToSearchParams(next, nextPage)
    if (view === 'map') sp.set('view', 'map')
    setSearchParams(sp)
  }

  const setView = (v: 'list' | 'map') => {
    const sp = new URLSearchParams(searchParams)
    if (v === 'map') sp.set('view', 'map')
    else sp.delete('view')
    setSearchParams(sp, { replace: true })
  }

  const changePage = (p: number) => {
    update(filters, p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const activeCount = countActiveFilters(filters)
  const total = result.data?.pagination.total ?? 0
  const items = result.data?.data ?? []

  const filtersPanel = (
    <FiltersPanel
      key={filtersToSearchParams(filters).toString()}
      value={filters}
      facets={facets.data}
      onApply={(f) => {
        update(f)
        setShowFilters(false)
      }}
      onReset={() => update({ sort: filters.sort })}
    />
  )

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {filters.transactionType === 'rent' ? 'Proprietăți de închiriat' : filters.transactionType === 'sale' ? 'Proprietăți de vânzare' : 'Toate anunțurile'}
            {filters.city ? ` în ${filters.city}` : ''}
          </h1>
          <p className="mt-1 text-muted" aria-live="polite">
            {result.loading ? 'Se caută…' : `${formatNumber(total)} ${total === 1 ? 'rezultat' : 'rezultate'}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="sort" className="sr-only">
            Sortare
          </label>
          <select id="sort" className="input h-10 w-auto" value={filters.sort ?? 'newest'} onChange={(e) => update({ ...filters, sort: e.target.value as SortOption })}>
            {Object.entries(SORT_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
          <div className="flex rounded-control border border-line bg-surface p-0.5" role="group" aria-label="Mod de afișare">
            {(
              [
                ['list', LayoutGrid, 'Listă'],
                ['map', MapIcon, 'Hartă'],
              ] as const
            ).map(([v, Icon, label]) => (
              <button
                key={v}
                onClick={() => setView(v)}
                aria-pressed={view === v}
                className={`flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium ${view === v ? 'bg-primary text-white' : 'text-muted hover:text-heading'}`}
              >
                <Icon className="size-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
          {isAuthenticated && (
            <ActionButton variant="secondary" onClick={() => setSaveOpen(true)}>
              <BookmarkPlus className="size-4" aria-hidden /> Salvează căutarea
            </ActionButton>
          )}
          <ActionButton variant="secondary" className="lg:hidden" onClick={() => setShowFilters(true)}>
            <SlidersHorizontal className="size-4" aria-hidden /> Filtre{activeCount ? ` (${activeCount})` : ''}
          </ActionButton>
        </div>
      </div>

      {activeCount > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {describeFilters(filters).map((d) => (
            <span key={d} className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-primary">
              {d}
            </span>
          ))}
          <button onClick={() => update({ sort: filters.sort })} className="text-xs font-medium text-muted underline hover:text-heading">
            Șterge filtrele
          </button>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="card sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto p-5">{filtersPanel}</div>
        </aside>

        {showFilters && (
          <div className="fixed inset-0 z-[1200] bg-heading/40 lg:hidden" onClick={() => setShowFilters(false)}>
            <div role="dialog" aria-modal="true" aria-label="Filtre" className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-surface p-5" onClick={(e) => e.stopPropagation()}>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Filtre</h2>
                <button onClick={() => setShowFilters(false)} aria-label="Închide filtrele" className="rounded-control p-1 hover:bg-accent">
                  <X className="size-5" />
                </button>
              </div>
              {filtersPanel}
            </div>
          </div>
        )}

        <section aria-label="Rezultate" aria-busy={result.loading}>
          {result.error ? (
            <ErrorState message={result.error} onRetry={result.reload} />
          ) : !result.loading && items.length === 0 && view !== 'map' ? (
            <EmptyState
              title="Nicio proprietate găsită"
              description="Încercați să lărgiți intervalele de preț sau suprafață ori să eliminați unele filtre."
              action={
                <ActionButton variant="secondary" onClick={() => update({})}>
                  Vezi toate anunțurile
                </ActionButton>
              }
            />
          ) : view === 'map' ? (
            <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
              <div className="space-y-2 xl:sticky xl:top-24 xl:self-start">
                <div className="flex flex-wrap gap-2">
                  <ActionButton variant="secondary" disabled={!visibleBounds || visibleBounds.west < -180 || visibleBounds.east > 180 || visibleBounds.south < -90 || visibleBounds.north > 90} onClick={() => {
                    if (visibleBounds) {
                      setSearchBounds(visibleBounds)
                      const sp = new URLSearchParams(searchParams)
                      sp.delete('page')
                      setSearchParams(sp)
                    }
                  }}>Caută în zona vizibilă</ActionButton>
                  {searchBounds && <ActionButton variant="ghost" onClick={() => setSearchBounds(null)}>Elimină zona</ActionButton>}
                </div>
                <LazyMap properties={items} activeId={hovered} onBoundsChange={setVisibleBounds} fitToProperties={!searchBounds} className="h-[600px]" />
              </div>
              <div className="space-y-4">
                {!result.loading && items.length === 0 && <p className="card p-5">Nu există anunțuri în această zonă.</p>}
                {items.map((p) => (
                  <PropertyCard key={p._id} property={p} highlighted={hovered === p._id} onHover={setHovered} />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {result.loading ? Array.from({ length: 6 }, (_, i) => <CardSkeleton key={i} />) : items.map((p) => <PropertyCard key={p._id} property={p} />)}
            </div>
          )}

          {result.data && (
            <div className="mt-8 space-y-2">
              <Pagination page={page} totalPages={result.data.pagination.totalPages} onChange={changePage} />
              {total > 0 && (
                <p className="text-center text-xs text-muted">
                  Afișate {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} din {total}
                </p>
              )}
            </div>
          )}
        </section>
      </div>

      <SaveSearchDialog open={saveOpen} onClose={() => setSaveOpen(false)} filters={filters} />
    </div>
  )
}
