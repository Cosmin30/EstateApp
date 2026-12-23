import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchRequests, updateRequest } from '../api/requests'
import { getErrorMessage } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ActionButton } from '../components/ui/ActionButton'
import { ErrorState, Spinner } from '../components/ui/States'
import { FormAlert } from '../components/ui/FormAlert'
export function AgentInboxPage() {
  const result = useAsync((s) => fetchRequests(s), [])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  useDocumentTitle('Solicitări de contact')
  async function change(id: string, status: 'read' | 'answered') {
    setBusy(id); setError('')
    try { await updateRequest(id, status); result.reload() }
    catch (e) { setError(getErrorMessage(e)) }
    finally { setBusy('') }
  }
  return <div className="container-page space-y-5 py-10">
    <h1 className="text-3xl font-bold text-heading">Solicitări de contact</h1>
    {error && <FormAlert message={error} />}
    {result.loading ? <Spinner /> : result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : !result.data?.length ? <p className="card p-5">Nu ai solicitări de contact.</p> :
      result.data.map((r) => <article key={r._id} className="card space-y-2 p-5">
        {r.property && <Link className="font-semibold text-primary underline" to={`/properties/${r.property._id}`}>{r.property.title}</Link>}
        <p>{r.name} · <a className="text-primary underline" href={`mailto:${r.email}`}>{r.email}</a> {r.phone && `· ${r.phone}`}</p>
        <p className="text-sm">{new Date(r.createdAt).toLocaleString('ro-RO')} · {{ new: 'Nouă', read: 'Citită', answered: 'Răspuns trimis' }[r.status]}</p>
        <p className="whitespace-pre-line">{r.message}</p>
        <div className="flex gap-2">
          {r.status === 'new' && <ActionButton variant="secondary" disabled={busy === r._id} onClick={() => change(r._id, 'read')}>Marchează citită</ActionButton>}
          {r.status !== 'answered' && <ActionButton variant="secondary" disabled={busy === r._id} onClick={() => change(r._id, 'answered')}>Marchează rezolvată</ActionButton>}
        </div>
      </article>)}
  </div>
}
