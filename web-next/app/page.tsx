import Link from 'next/link'
import { getFacets, getProperties } from '@/lib/api'
import { PropertyCard } from '@/components/PropertyCard'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const [featured, facets] = await Promise.all([getProperties(new URLSearchParams({ featured: 'true', limit: '6' })), getFacets()])
  return (
    <>
      <section className="bg-accent py-16">
        <div className="container-page">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">Găsește locuința potrivită.</h1>
          <p className="mt-4 max-w-xl text-lg text-muted">Proprietăți de vânzare și de închiriat în {facets.cities.length} orașe din România.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {facets.cities.map((c) => (
              <Link key={c.city} href={`/properties?city=${encodeURIComponent(c.city)}`} className="rounded-full bg-surface px-4 py-2 text-sm font-medium hover:text-primary">
                {c.city} ({c.count})
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="container-page py-12">
        <h2 className="mb-6 text-2xl font-bold">Proprietăți recomandate</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.data.map((p) => (
            <PropertyCard key={p._id} p={p} />
          ))}
        </div>
      </section>
    </>
  )
}
