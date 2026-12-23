import { useState } from 'react'
import { Link } from 'react-router-dom'
import { requestViewing } from '../../api/viewings'
import { getErrorMessage } from '../../api/client'
import { useAuth } from '../../hooks/useAuth'
import { ActionButton } from '../ui/ActionButton'
import { FormAlert } from '../ui/FormAlert'
export function RequestViewing({ propertyId }: { propertyId: string }) {
  const { user } = useAuth()
  const [date, setDate] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try { await requestViewing(propertyId, new Date(date).toISOString(), note); setSent(true) }
    catch (err) { setError(getErrorMessage(err)) }
    finally { setBusy(false) }
  }
  return <section className="card space-y-3 p-5">
    <h2 className="text-lg font-semibold text-heading">Solicită o vizionare</h2>
    {!user ? <Link className="text-primary underline" to="/login" state={{ from: `/properties/${propertyId}` }}>Autentifică-te pentru programare</Link> : sent ? <p role="status" className="text-success">Cererea a fost trimisă agentului.</p> :
      <form className="space-y-3" onSubmit={submit}>
        {error && <FormAlert message={error} />}
        <label className="grid gap-1 text-sm">Data și ora preferate<input required type="datetime-local" className="input" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="grid gap-1 text-sm">Mesaj opțional<textarea className="input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <ActionButton type="submit" loading={busy}>Trimite cererea</ActionButton>
      </form>}
  </section>
}
