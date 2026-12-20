/** Lista de anunțuri randată pe server: filtrele din URL sunt trimise direct API-ului Express. */
import type { Metadata } from 'next'
import Link from 'next/link'
import { getFacets, getProperties, pickFilters } from '@/lib/api'
import { PropertyCard } from '@/components/PropertyCard'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams
  const tx = sp.transactionType === 'rent' ? 'de închiriat' : sp.transactionType === 'sale' ? 'de vânzare' : ''
  const city = typeof sp.city === 'string' ? ` în ${sp.city}` : ''
  const title = `Proprietăți ${tx}${city}`.replace(/\s+/g, ' ')
  return { title, description: `${title} — anunțuri cu preț pe m², fotografii și hartă.`, alternates: { canonical: `/properties?${pickFilters(sp)}` } }
}

export default async function PropertiesPage({ searchParams }: Props) {
  const sp = await searchParams
  const query = pickFilters(sp)
  query.set('limit', '12')
  const [{ data, pagination }, facets] = await Promise.all([getProperties(query), getFacets()])

  const pageLink = (page: number) => {
    const q = pickFilters(sp)
    q.set('page', String(page))
    return `/properties?${q}`
  }

  return (
    <div className="container-page py-8">
      <h1 className="text-3xl font-bold tracking-tight">Anunțuri imobiliare</h1>
      <p className="mt-1 text-muted">{pagination.total} rezultate</p>

      {/* Formular GET clasic: funcționează și fără JavaScript */}
      <form action="/properties" className="card mt-6 grid gap-3 p-4 sm:grid-cols-5">
        <select name="transactionType" defaultValue={(sp.transactionType as string) ?? ''} className="input" aria-label="Tranzacție">
          <option value="">Vânzare și închiriere</option>
          <option value="sale">Vânzare</option>
          <option value="rent">Închiriere</option>
        </select>
        <select name="city" defaultValue={(sp.city as string) ?? ''} className="input" aria-label="Oraș">
          <option value="">Toate orașele</option>
          {facets.cities.map((c) => (
            <option key={c.city}>{c.city}</option>
          ))}
        </select>
        <input name="maxPrice" type="number" min={0} placeholder="Preț maxim (€)" defaultValue={(sp.maxPrice as string) ?? ''} className="input" aria-label="Preț maxim" />
        <input name="minRooms" type="number" min={1} placeholder="Camere minim" defaultValue={(sp.minRooms as string) ?? ''} className="input" aria-label="Camere minim" />
        <button className="btn">Caută</button>
      </form>

      {data.length === 0 ? (
        <p className="card mt-8 p-10 text-center text-muted">Nicio proprietate nu corespunde filtrelor.</p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => (
            <PropertyCard key={p._id} p={p} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <nav aria-label="Paginare" className="mt-8 flex justify-center gap-1">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pageLink(n)}
              aria-current={n === pagination.page ? 'page' : undefined}
              className={`flex size-10 items-center justify-center rounded-control text-sm font-medium ${n === pagination.page ? 'bg-primary text-white' : 'hover:bg-accent'}`}
            >
              {n}
            </Link>
          ))}
        </nav>
      )}
    </div>
  )
}
