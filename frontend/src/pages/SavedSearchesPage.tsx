/** Căutări salvate: refolosire (aplică filtrele), activarea alertelor și ștergere. */
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, BellOff, Bookmark, Play, Trash2 } from 'lucide-react'
import { deleteSavedSearch, fetchSavedSearches, updateSavedSearch, markSavedSearchUsed } from '../api/user'
import { getErrorMessage } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToast } from '../context/ToastContext'
import type { SavedSearch } from '../types/property'
import { describeFilters, filtersToSearchParams } from '../utils/filters'
import { formatDate } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { ActionButton, LinkButton } from '../components/ui/ActionButton'
import { EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { Modal } from '../components/ui/Modal'

export function SavedSearchesPage() {
  useDocumentTitle('Căutări salvate')
  const navigate = useNavigate()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useAsync(() => fetchSavedSearches(), [])
  const [toDelete, setToDelete] = useState<SavedSearch | null>(null)
  const [busy, setBusy] = useState(false)

  const apply = async (s: SavedSearch) => {
    markSavedSearchUsed(s._id).catch(() => undefined) // marcăm utilizarea, fără a bloca navigarea
    navigate(`/properties?${filtersToSearchParams(s.filters)}`)
  }

  const toggleAlerts = async (s: SavedSearch) => {
    setData((list) => list?.map((x) => (x._id === s._id ? { ...x, alertsEnabled: !s.alertsEnabled } : x)))
    try {
      await updateSavedSearch(s._id, { alertsEnabled: !s.alertsEnabled })
      toast.show(s.alertsEnabled ? 'Alertele au fost dezactivate' : 'Alertele au fost activate', 'success')
    } catch (err) {
      setData((list) => list?.map((x) => (x._id === s._id ? s : x)))
      toast.show(getErrorMessage(err), 'error')
    }
  }

  const confirmDelete = async () => {
    if (!toDelete) return
    setBusy(true)
    try {
      await deleteSavedSearch(toDelete._id)
      setData((list) => list?.filter((x) => x._id !== toDelete._id))
      toast.show('Căutarea a fost ștearsă')
      setToDelete(null)
    } catch (err) {
      toast.show(getErrorMessage(err), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container-page py-8">
      <PageHeader
        title="Căutări salvate"
        subtitle="Refolosiți filtrele preferate și primiți alerte când scad prețurile."
        actions={
          <LinkButton to="/properties" variant="secondary">
            Căutare nouă
          </LinkButton>
        }
      />
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data?.length ? (
        <EmptyState
          icon={Bookmark}
          title="Nicio căutare salvată"
          description="Setați filtrele pe pagina de anunțuri și apăsați „Salvează căutarea”."
          action={<LinkButton to="/properties">Mergi la anunțuri</LinkButton>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data.map((s) => (
            <li key={s._id} className="card flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold">{s.name}</h2>
                  <p className="text-xs text-muted">
                    Creată pe {formatDate(s.createdAt)}
                    {s.lastUsedAt ? ` · folosită ultima dată pe ${formatDate(s.lastUsedAt)}` : ''}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">{s.resultCount ?? 0} rezultate</span>
              </div>
              <ul className="flex flex-wrap gap-1.5" aria-label="Filtre">
                {describeFilters(s.filters).map((d) => (
                  <li key={d} className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">
                    {d}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <ActionButton size="sm" onClick={() => apply(s)}>
                  <Play className="size-3.5" aria-hidden /> Aplică
                </ActionButton>
                <ActionButton size="sm" variant="secondary" onClick={() => toggleAlerts(s)} aria-pressed={s.alertsEnabled}>
                  {s.alertsEnabled ? <Bell className="size-3.5 text-success" aria-hidden /> : <BellOff className="size-3.5" aria-hidden />}
                  {s.alertsEnabled ? 'Alerte active' : 'Alerte oprite'}
                </ActionButton>
                <ActionButton size="sm" variant="danger" className="ml-auto" onClick={() => setToDelete(s)} aria-label={`Șterge căutarea ${s.name}`}>
                  <Trash2 className="size-3.5" aria-hidden />
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Ștergeți căutarea?">
        <p className="text-sm text-muted">Căutarea „{toDelete?.name}” va fi ștearsă definitiv. Anunțurile nu sunt afectate.</p>
        <div className="mt-6 flex justify-end gap-2">
          <ActionButton variant="secondary" onClick={() => setToDelete(null)}>
            Renunță
          </ActionButton>
          <ActionButton variant="danger" onClick={confirmDelete} loading={busy}>
            Șterge
          </ActionButton>
        </div>
      </Modal>
    </div>
  )
}
