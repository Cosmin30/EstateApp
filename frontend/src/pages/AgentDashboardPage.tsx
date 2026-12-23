import { Link } from 'react-router-dom'
import { changePropertyStatus, listAgentProperties } from '../api/agent'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { getErrorMessage } from '../api/client'
import { useState } from 'react'
import { ActionButton, LinkButton } from '../components/ui/ActionButton'
import { ErrorState, Spinner } from '../components/ui/States'
import { FormAlert } from '../components/ui/FormAlert'
import { formatListingPrice } from '../utils/format'

export function AgentDashboardPage() {
  const { user } = useAuth()
  const result = useAsync((signal) => listAgentProperties(signal), [])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  useDocumentTitle('Panou agent')
  if (user?.role !== 'agent') return <div className="container-page py-10"><FormAlert message="Această pagină este disponibilă conturilor de agent." /></div>
  async function changeStatus(id: string, status: 'published' | 'archived') {
    setBusy(id)
    setError('')
    try { await changePropertyStatus(id, status); result.reload() }
    catch (e) { setError(getErrorMessage(e)) }
    finally { setBusy('') }
  }
  const items = result.data ?? []
  const labels = { draft: 'Ciornă', published: 'Publicat', archived: 'Arhivat' }
  return (
    <div className="container-page space-y-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="text-3xl font-bold text-heading">Panou agent</h1><p className="mt-1 text-muted">Gestionează anunțurile tale imobiliare.</p></div>
        <LinkButton to="/agent/properties/new">Adaugă anunț</LinkButton>
      </div>
      <div className="flex flex-wrap gap-3">
        <LinkButton variant="secondary" to="/agent/calendar">Calendar vizionări</LinkButton>
        <LinkButton variant="secondary" to="/agent/inbox">Solicitări de contact</LinkButton>
        <LinkButton variant="secondary" to="/market-insights">Prețuri pe cartiere</LinkButton>
      </div>
      {result.loading ? <Spinner /> : result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : <>
        <div className="grid gap-3 sm:grid-cols-3">
          {(['draft', 'published', 'archived'] as const).map((s) => <div key={s} className="card p-5"><p className="text-sm">{labels[s]}</p><p className="text-3xl font-bold text-heading">{items.filter((p) => p.status === s).length}</p></div>)}
        </div>
        <h2 className="text-xl font-semibold text-heading">Anunțurile mele</h2>
        {error && <FormAlert message={error} />}
        {!items.length && <p className="card p-6">Nu ai încă anunțuri. Adaugă primul anunț folosind butonul de mai sus.</p>}
        {items.map((p) => <article key={p._id} className="card flex flex-wrap items-center gap-4 p-4">
          {p.images[0] && <img src={p.images[0].url} alt="" className="h-20 w-28 rounded-control object-cover" />}
          <div className="min-w-40 flex-1"><h3 className="font-semibold text-heading">{p.title}</h3><p className="text-sm">{p.address.city} · {formatListingPrice(p)} · {labels[p.status ?? 'draft']}</p></div>
          <Link className="font-medium text-primary underline" to={`/agent/properties/${p._id}/edit`}>Editează</Link>
          <ActionButton variant="secondary" disabled={busy === p._id} onClick={() => changeStatus(p._id, p.status === 'published' ? 'archived' : 'published')}>
            {p.status === 'published' ? 'Arhivează' : 'Publică'}
          </ActionButton>
        </article>)}
      </>}
    </div>
  )
}
