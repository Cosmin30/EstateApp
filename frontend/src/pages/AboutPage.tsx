import { Building2, Map, ShieldCheck, Users } from 'lucide-react'
import { fetchFacets } from '../api/properties'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { LinkButton } from '../components/ui/ActionButton'

const VALUES = [
  { icon: ShieldCheck, title: 'Anunțuri verificate', text: 'Fiecare proprietate este publicată de un agent înregistrat, care răspunde de corectitudinea datelor.' },
  { icon: Map, title: 'Totul pe hartă', text: 'Amplasarea exactă și căutarea pe hartă vă ajută să alegeți zona potrivită.' },
  { icon: Building2, title: 'Prețuri transparente', text: 'Prețul pe m² și istoricul prețului sunt afișate pentru fiecare anunț.' },
  { icon: Users, title: 'Agenți dedicați', text: 'Contactați direct agentul și programați o vizionare în câteva minute.' },
]

export function AboutPage() {
  useDocumentTitle('Despre noi')
  const facets = useAsync((s) => fetchFacets(s), [])
  const stats = [
    [facets.data?.ranges.total ?? '—', 'anunțuri active'],
    [facets.data?.cities.length ?? '—', 'orașe'],
    [facets.data?.cities.reduce((n, c) => n + c.neighborhoods.length, 0) ?? '—', 'cartiere'],
  ]

  return (
    <>
      <section className="bg-accent">
        <div className="container-page py-16 text-center">
          <h1 className="text-4xl font-bold tracking-tight">Despre EstateHub</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
            EstateHub este o platformă pentru vânzarea și închirierea proprietăților, în care agenții publică anunțuri, iar vizitatorii le caută după
            locație, preț și caracteristici — într-o listă sau pe hartă.
          </p>
          <dl className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-4">
            {stats.map(([v, l]) => (
              <div key={l as string} className="card p-4">
                <dd className="text-3xl font-bold text-primary">{v}</dd>
                <dt className="text-sm text-muted">{l}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <section className="container-page grid gap-6 py-14 sm:grid-cols-2">
        {VALUES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card flex gap-4 p-6">
            <span className="h-fit rounded-control bg-accent p-2.5">
              <Icon className="size-6 text-primary" aria-hidden />
            </span>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          </div>
        ))}
      </section>
      <section className="container-page">
        <div className="card p-8">
          <h2 className="text-xl font-bold">Echipa</h2>
          <p className="mt-2 text-muted">
            Proiect realizat la disciplina „Dezvoltarea sistemelor Web” de <strong className="text-heading">Teodor Ungureanu</strong> (platforma publică, favorite, căutări salvate,
            comparare, calculator ipotecar, istoric prețuri) și <strong className="text-heading">Cosmin Cocea</strong> (autentificare, panoul agenților, hărți, infrastructură).
            Stiva tehnică: React 19, Express 5, MongoDB, Leaflet + OpenStreetMap.
          </p>
          <div className="mt-6 flex gap-2">
            <LinkButton to="/properties">Vezi anunțurile</LinkButton>
            <LinkButton to="/contact" variant="secondary">
              Contactează-ne
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  )
}
