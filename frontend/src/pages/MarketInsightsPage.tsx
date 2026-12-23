import { lazy, Suspense, useState } from 'react'
import { api } from '../api/client'
import { fetchFacets } from '../api/properties'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ErrorState, Spinner } from '../components/ui/States'
import type { MarketArea } from '../components/map/MarketMap'
import type { TransactionType } from '../types/property'
const MarketMap = lazy(() => import('../components/map/MarketMap'))
export function MarketInsightsPage() {
  const facets = useAsync((s) => fetchFacets(s), [])
  const [selected, setSelected] = useState('')
  const [transactionType, setTransaction] = useState<TransactionType>('sale')
  const [currency, setCurrency] = useState('EUR')
  const city = selected || facets.data?.cities[0]?.city || ''
  const result = useAsync(async (signal) => city ? (await api.get<{ data: MarketArea[] }>('/market-insights', { params: { city, transactionType, currency }, signal })).data.data : [], [city, transactionType, currency])
  useDocumentTitle('Prețuri pe cartiere')
  return <div className="container-page space-y-6 py-10">
    <h1 className="text-3xl font-bold text-heading">Prețuri pe cartiere</h1>
    <p>Media prețului pe m² pentru anunțurile publicate, grupate după cartier.</p>
    <div className="grid gap-3 sm:grid-cols-3">
      <label className="grid gap-1">Oraș<select className="input" value={city} onChange={(e) => setSelected(e.target.value)}>{facets.data?.cities.map((c) => <option key={c.city}>{c.city}</option>)}</select></label>
      <label className="grid gap-1">Tranzacție<select className="input" value={transactionType} onChange={(e) => setTransaction(e.target.value as TransactionType)}><option value="sale">Vânzare</option><option value="rent">Închiriere</option></select></label>
      <label className="grid gap-1">Monedă<select className="input" value={currency} onChange={(e) => setCurrency(e.target.value)}><option>EUR</option><option>RON</option></select></label>
    </div>
    {facets.error || result.error ? <ErrorState message={facets.error || result.error || ''} onRetry={() => { facets.reload(); result.reload() }} /> : facets.loading || result.loading ? <Spinner /> : !result.data?.length ? <p className="card p-5">Nu există date pentru selecția curentă.</p> : <>
      <Suspense fallback={<Spinner />}><MarketMap areas={result.data} currency={currency} /></Suspense>
      <p className="text-sm">Verde indică prețuri mai mici, roșu prețuri mai mari în selecția curentă.</p>
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-line"><th className="p-3">Cartier</th><th>Medie / m²</th><th>Anunțuri</th></tr></thead>
        <tbody>{result.data.map((a) => <tr key={a.neighborhood} className="border-b border-line"><td className="p-3">{a.neighborhood}</td><td>{a.average} {currency}</td><td>{a.count}</td></tr>)}</tbody></table></div>
    </>}
  </div>
}
