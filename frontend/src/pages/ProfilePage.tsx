import { useState } from 'react'
import { updateProfile } from '../api/viewings'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../hooks/useAuth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ActionButton } from '../components/ui/ActionButton'
import { FormAlert } from '../components/ui/FormAlert'
export function ProfilePage() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useDocumentTitle('Profil')
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try { await updateProfile(name); window.location.reload() }
    catch (err) { setError(getErrorMessage(err)); setBusy(false) }
  }
  return <div className="container-page max-w-xl space-y-5 py-10">
    <h1 className="text-3xl font-bold text-heading">Profilul meu</h1>
    <form className="card space-y-4 p-6" onSubmit={submit}>
      {error && <FormAlert message={error} />}
      <label className="grid gap-1">Nume<input className="input" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <p>Email · {user?.email}</p><p>Rol · {user?.role === 'agent' ? 'Agent' : 'Utilizator'}</p>
      <ActionButton type="submit" loading={busy}>Salvează profilul</ActionButton>
    </form>
  </div>
}
