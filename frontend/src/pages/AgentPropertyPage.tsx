import { lazy, Suspense, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getAgentProperty, saveAgentProperty, uploadPropertyImages, type AgentPropertyInput } from '../api/agent'
import { getErrorMessage } from '../api/client'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ActionButton, LinkButton } from '../components/ui/ActionButton'
import { FormAlert } from '../components/ui/FormAlert'
import { ErrorState, Spinner } from '../components/ui/States'
import type { Property, PropertyType, TransactionType } from '../types/property'

const LocationPicker = lazy(() => import('../components/map/LocationPicker'))
const types: Record<PropertyType, string> = { apartment: 'Apartament', house: 'Casă', studio: 'Garsonieră', land: 'Teren', commercial: 'Spațiu comercial' }
const initial: AgentPropertyInput = {
  title: '', description: '', transactionType: 'sale', propertyType: 'apartment',
  price: 0, currency: 'EUR', rooms: 1, bathrooms: 1, area: 0,
  address: { city: '', neighborhood: '', street: '' },
  location: { type: 'Point', coordinates: [26.1025, 44.4268] },
  images: [], features: [], status: 'draft',
}
function fromProperty(p: Property): AgentPropertyInput {
  return {
    title: p.title, description: p.description ?? '', transactionType: p.transactionType,
    propertyType: p.propertyType, price: p.price, currency: p.currency, rooms: p.rooms,
    bathrooms: p.bathrooms ?? 1, area: p.area, yearBuilt: p.yearBuilt, floor: p.floor,
    totalFloors: p.totalFloors, address: p.address, location: p.location,
    images: p.images, features: p.features ?? [], status: p.status ?? 'draft',
  }
}

function PropertyForm({ property }: { property?: Property }) {
  const navigate = useNavigate()
  const [form, setForm] = useState<AgentPropertyInput>(() => property ? fromProperty(property) : { ...initial })
  const [features, setFeatures] = useState(() => property?.features?.join(', ') ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const set = <K extends keyof AgentPropertyInput>(key: K, value: AgentPropertyInput[K]) => setForm((f) => ({ ...f, [key]: value }))
  const field = (label: string, value: string | number, change: (v: string) => void, options: { type?: string; required?: boolean; min?: number; max?: number } = {}) => (
    <label className="grid gap-1.5 text-sm font-medium text-heading">{label}
      <input className="input" type={options.type ?? 'text'} value={value} required={options.required} min={options.min} max={options.max} step={options.type === 'number' ? 'any' : undefined} onChange={(e) => change(e.target.value)} />
    </label>
  )
  async function upload(files: FileList | null) {
    if (!files?.length) return
    const selected = Array.from(files)
    if (selected.length + form.images.length > 10 || selected.some((f) => f.size > 3 * 1024 * 1024)) {
      setError('Sunt permise maximum 10 fotografii, fiecare de cel mult 3 MB.')
      return
    }
    setUploading(true); setError('')
    try {
      const images = await uploadPropertyImages(selected)
      setForm((f) => ({ ...f, images: [...f.images, ...images].slice(0, 10) }))
    } catch (e) { setError(getErrorMessage(e)) }
    finally { setUploading(false) }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    try {
      await saveAgentProperty({ ...form, features: features.split(',').map((s) => s.trim()).filter(Boolean) }, property?._id)
      navigate('/agent/dashboard')
    } catch (err) { setError(getErrorMessage(err)) }
    finally { setBusy(false) }
  }
  const [lng, lat] = form.location.coordinates
  return <form onSubmit={submit} className="card space-y-6 p-5 sm:p-8">
    {error && <FormAlert message={error} />}
    <div className="grid gap-4 md:grid-cols-2">
      {field('Titlu', form.title, (v) => set('title', v), { required: true })}
      <label className="grid gap-1.5 text-sm font-medium text-heading">Tip tranzacție
        <select className="input" value={form.transactionType} onChange={(e) => set('transactionType', e.target.value as TransactionType)}>
          <option value="sale">Vânzare</option><option value="rent">Închiriere</option>
        </select>
      </label>
      <label className="grid gap-1.5 text-sm font-medium text-heading">Tip proprietate
        <select className="input" value={form.propertyType} onChange={(e) => set('propertyType', e.target.value as PropertyType)}>
          {Object.entries(types).map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </label>
      {field('Preț', form.price || '', (v) => set('price', Number(v)), { type: 'number', required: true, min: 0.01 })}
      <label className="grid gap-1.5 text-sm font-medium text-heading">Monedă
        <select className="input" value={form.currency} onChange={(e) => set('currency', e.target.value)}><option>EUR</option><option>RON</option></select>
      </label>
      {field('Suprafață (m²)', form.area || '', (v) => set('area', Number(v)), { type: 'number', required: true, min: 0.01 })}
      {field('Camere', form.rooms, (v) => set('rooms', Number(v)), { type: 'number', required: true, min: 1 })}
      {field('Băi', form.bathrooms ?? 1, (v) => set('bathrooms', Number(v)), { type: 'number', min: 0 })}
      {field('An construcție', form.yearBuilt ?? '', (v) => set('yearBuilt', v ? Number(v) : undefined), { type: 'number', min: 1800, max: 2100 })}
      {field('Etaj', form.floor ?? '', (v) => set('floor', v ? Number(v) : undefined), { type: 'number' })}
      {field('Etaje clădire', form.totalFloors ?? '', (v) => set('totalFloors', v ? Number(v) : undefined), { type: 'number', min: 0 })}
      {field('Caracteristici (separate prin virgulă)', features, setFeatures)}
    </div>
    <label className="grid gap-1.5 text-sm font-medium text-heading">Descriere
      <textarea className="input min-h-28" value={form.description ?? ''} maxLength={5000} onChange={(e) => set('description', e.target.value)} />
    </label>
    <h2 className="text-xl font-semibold text-heading">Locație</h2>
    <div className="grid gap-4 md:grid-cols-3">
      {(['city', 'neighborhood', 'street'] as const).map((key, i) => <div key={key}>{field(['Oraș', 'Cartier', 'Stradă'][i], form.address[key] ?? '', (v) => set('address', { ...form.address, [key]: v }), { required: key === 'city' })}</div>)}
    </div>
    <p className="text-sm">Selectează poziția pe hartă sau introdu coordonatele.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      {field('Latitudine', lat, (v) => set('location', { type: 'Point', coordinates: [lng, Number(v)] }), { type: 'number', min: -90, max: 90 })}
      {field('Longitudine', lng, (v) => set('location', { type: 'Point', coordinates: [Number(v), lat] }), { type: 'number', min: -180, max: 180 })}
    </div>
    <Suspense fallback={<Spinner label="Se încarcă harta…" />}><LocationPicker coordinates={form.location.coordinates} onChange={(coordinates) => set('location', { type: 'Point', coordinates })} /></Suspense>
    <h2 className="text-xl font-semibold text-heading">Fotografii</h2>
    <label className="grid gap-2 text-sm">JPG, PNG sau WebP, maximum 3 MB fiecare
      <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={uploading || form.images.length >= 10} onChange={(e) => { void upload(e.target.files); e.target.value = '' }} />
    </label>
    {uploading && <p role="status">Se încarcă fotografiile…</p>}
    <div className="flex flex-wrap gap-3">{form.images.map((image, i) => <div key={image.url}>
      <img src={image.url} alt={image.alt ?? `Fotografia ${i + 1}`} className="h-24 w-32 rounded-control object-cover" />
      <button type="button" className="text-sm text-danger underline" onClick={() => set('images', form.images.filter((_, n) => n !== i))}>Elimină</button>
    </div>)}</div>
    <label className="grid gap-1.5 text-sm font-medium text-heading">Stare
      <select className="input" value={form.status ?? 'draft'} onChange={(e) => set('status', e.target.value as AgentPropertyInput['status'])}>
        <option value="draft">Ciornă</option><option value="published">Publicat</option><option value="archived">Arhivat</option>
      </select>
    </label>
    <div className="flex gap-3">
      <ActionButton type="submit" loading={busy} disabled={uploading}>Salvează</ActionButton>
      <LinkButton variant="secondary" to="/agent/dashboard">Înapoi</LinkButton>
    </div>
  </form>
}

function EditForm({ id }: { id: string }) {
  const result = useAsync((signal) => getAgentProperty(id, signal), [id])
  if (result.loading) return <Spinner />
  if (result.error || !result.data) return <ErrorState message={result.error ?? 'Anunț negăsit.'} onRetry={result.reload} />
  return <PropertyForm key={id} property={result.data} />
}

export function AgentPropertyPage() {
  const { id } = useParams()
  useDocumentTitle(id ? 'Editează anunțul' : 'Adaugă anunț')
  return <div className="container-page max-w-4xl space-y-5 py-10">
    <h1 className="text-3xl font-bold text-heading">{id ? 'Editează anunțul' : 'Adaugă anunț'}</h1>
    {id ? <EditForm key={id} id={id} /> : <PropertyForm />}
  </div>
}
