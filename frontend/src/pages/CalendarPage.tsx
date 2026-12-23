import { useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchViewings, updateViewing } from '../api/viewings'
import { getErrorMessage } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ActionButton } from '../components/ui/ActionButton'
import { FormAlert } from '../components/ui/FormAlert'
import { ErrorState, Spinner } from '../components/ui/States'
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function CalendarPage() {
  const { user } = useAuth()
  const result = useAsync((s) => fetchViewings(s), [])
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1))
  const [selected, setSelected] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')
  useDocumentTitle('Calendar vizionări')
  const first = (month.getDay() + 6) % 7
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const items = result.data ?? []
  async function change(id: string, status: 'confirmed' | 'cancelled') {
    setBusy(id); setError('')
    try { await updateViewing(id, status); result.reload() }
    catch (e) { setError(getErrorMessage(e)) }
    finally { setBusy('') }
  }
  const visible = items.filter((v) => selected ? dateKey(new Date(v.startsAt)) === selected : new Date(v.startsAt).getMonth() === month.getMonth() && new Date(v.startsAt).getFullYear() === month.getFullYear())
  function move(delta: number) { setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1)); setSelected('') }
  return <div className="container-page space-y-6 py-10">
    <h1 className="text-3xl font-bold text-heading">Calendar vizionări</h1>
    <div className="card space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <ActionButton variant="secondary" onClick={() => move(-1)}>Luna anterioară</ActionButton>
        <h2 className="text-lg font-semibold text-heading">{month.toLocaleDateString('ro-RO', { month: 'long', year: 'numeric' })}</h2>
        <ActionButton variant="secondary" onClick={() => move(1)}>Luna următoare</ActionButton>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'].map((d) => <span key={d}>{d}</span>)}
        {Array.from({ length: first }, (_, i) => <span key={`blank-${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const key = dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1))
          const count = items.filter((v) => dateKey(new Date(v.startsAt)) === key && v.status !== 'cancelled').length
          return <button key={key} className={`rounded-control p-2 ${selected === key ? 'bg-primary text-white' : 'bg-background hover:bg-accent'}`} onClick={() => setSelected(selected === key ? '' : key)}>
            {i + 1}{count > 0 && <span className="block text-xs">{count} viz.</span>}
          </button>
        })}
      </div>
    </div>
    <h2 className="text-xl font-semibold text-heading">{selected ? `Vizionări · ${selected}` : 'Vizionările lunii'}</h2>
    {error && <FormAlert message={error} />}
    {result.loading ? <Spinner /> : result.error ? <ErrorState message={result.error} onRetry={result.reload} /> : !visible.length ? <p className="card p-5">Nu sunt programări în această perioadă.</p> : visible.map((v) => {
      const isAgent = typeof v.agent === 'object' && v.agent._id === user?.id
      const editable = v.status !== 'cancelled' && new Date(v.startsAt) > new Date()
      return <article key={v._id} className="card space-y-2 p-5">
        {v.property && <Link className="font-semibold text-primary underline" to={`/properties/${v.property._id}`}>{v.property.title}</Link>}
        <p>{new Date(v.startsAt).toLocaleString('ro-RO')} · {{ pending: 'În așteptare', confirmed: 'Confirmată', cancelled: 'Anulată' }[v.status]}</p>
        {isAgent && typeof v.requester === 'object' && <p>Solicitant: {v.requester.name}</p>}
        {v.note && <p>{v.note}</p>}
        <div className="flex gap-2">{editable && isAgent && v.status === 'pending' && <ActionButton disabled={busy === v._id} onClick={() => change(v._id, 'confirmed')}>Confirmă</ActionButton>}
          {editable && <ActionButton variant="secondary" disabled={busy === v._id} onClick={() => change(v._id, 'cancelled')}>Anulează</ActionButton>}</div>
      </article>
    })}
  </div>
}
