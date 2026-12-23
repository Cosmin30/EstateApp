import { useState } from 'react'
import { createSavedSearch } from '../../api/user'
import { getErrorMessage } from '../../api/client'
import { useToast } from '../../context/ToastContext'
import type { PropertyFilters } from '../../types/property'
import { describeFilters } from '../../utils/filters'
import { ActionButton } from '../ui/ActionButton'
import { Modal } from '../ui/Modal'

/** Dialog pentru salvarea filtrelor curente ca „căutare salvată”. */
export function SaveSearchDialog({ open, onClose, filters }: { open: boolean; onClose: () => void; filters: PropertyFilters }) {
  const toast = useToast()
  const summary = describeFilters(filters)
  const [name, setName] = useState('')
  const [alerts, setAlerts] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const finalName = name.trim() || summary.slice(0, 3).join(', ')
    if (finalName.length < 2) return setError('Numele trebuie să aibă minimum 2 caractere')
    setSaving(true)
    setError(null)
    try {
      await createSavedSearch({ name: finalName.slice(0, 80), filters, alertsEnabled: alerts })
      toast.show('Căutarea a fost salvată', 'success')
      setName('')
      onClose()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Salvează căutarea">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <ul className="flex flex-wrap gap-1.5">
          {summary.map((s) => (
            <li key={s} className="rounded-full bg-accent px-2.5 py-1 text-xs font-medium text-primary">
              {s}
            </li>
          ))}
        </ul>
        <div>
          <label htmlFor="saved-search-name" className="label">
            Nume
          </label>
          <input
            id="saved-search-name"
            className="input"
            placeholder={summary.slice(0, 3).join(', ')}
            value={name}
            maxLength={80}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'saved-search-error' : undefined}
          />
          {error && (
            <p id="saved-search-error" role="alert" className="field-error">
              {error}
            </p>
          )}
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={alerts} onChange={(e) => setAlerts(e.target.checked)} />
          <span>Anunță-mă când scade prețul unei proprietăți din această căutare</span>
        </label>
        <div className="flex justify-end gap-2">
          <ActionButton type="button" variant="secondary" onClick={onClose}>
            Renunță
          </ActionButton>
          <ActionButton type="submit" loading={saving}>
            Salvează
          </ActionButton>
        </div>
      </form>
    </Modal>
  )
}
