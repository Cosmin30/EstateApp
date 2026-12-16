import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PropertyCard } from '../components/properties/PropertyCard'
import {
  demoCities,
  demoProperties,
  propertyTypeLabels,
} from '../data/demoProperties'
import type {
  DemoPropertyType,
  TransactionType,
} from '../data/demoProperties'
import { useAuth } from '../hooks/useAuth'

interface AppliedFilters {
  transaction: TransactionType
  city: string
  propertyType: '' | DemoPropertyType
  maxPrice: number | null
}

const propertyTypes: DemoPropertyType[] = ['apartment', 'house', 'studio']

const steps = [
  {
    number: '01',
    title: 'Caută după ce contează',
    description:
      'Filtrează rapid după oraș, tipul proprietății și bugetul potrivit planurilor tale.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <circle
          cx="11"
          cy="11"
          r="6.25"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="m15.5 15.5 4 4"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Compară și salvează',
    description:
      'Păstrează anunțurile preferate și compară opțiunile într-un singur loc, fără stres.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path
          d="M12 20.25S4.75 15.9 4.75 9.9a4.15 4.15 0 0 1 7.25-2.75 4.15 4.15 0 0 1 7.25 2.75c0 6-7.25 10.35-7.25 10.35Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Vorbește direct cu agentul',
    description:
      'Trimite o solicitare și primește detalii despre proprietate sau organizează o vizionare.',
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="h-6 w-6"
      >
        <path
          d="M4.75 6.75A2.75 2.75 0 0 1 7.5 4h9a2.75 2.75 0 0 1 2.75 2.75v6.5A2.75 2.75 0 0 1 16.5 16H9.8l-3.55 2.75V16H7.5a2.75 2.75 0 0 1-2.75-2.75v-6.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 9h7M8.5 12h4.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
]

const inputClass =
  'h-11 w-full rounded-control border border-line bg-white px-3 text-sm text-heading outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-accent'

export function HomePage() {
  const { user } = useAuth()
  const [transaction, setTransaction] = useState<TransactionType>('sale')
  const [city, setCity] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [appliedFilters, setAppliedFilters] =
    useState<AppliedFilters | null>(null)

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const budget = Number(maxPrice)
    const validBudget =
      maxPrice.trim() !== '' && Number.isFinite(budget) && budget > 0
        ? budget
        : null

    setAppliedFilters({
      transaction,
      city,
      propertyType: propertyType as '' | DemoPropertyType,
      maxPrice: validBudget,
    })

    document.getElementById('proprietati')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }

  function resetFilters() {
    setTransaction('sale')
    setCity('')
    setPropertyType('')
    setMaxPrice('')
    setAppliedFilters(null)
  }

  const filteredProperties = appliedFilters
    ? demoProperties.filter((property) => {
        if (property.transaction !== appliedFilters.transaction) {
          return false
        }
        if (appliedFilters.city && property.city !== appliedFilters.city) {
          return false
        }
        if (
          appliedFilters.propertyType &&
          property.propertyType !== appliedFilters.propertyType
        ) {
          return false
        }
        if (
          appliedFilters.maxPrice !== null &&
          property.price > appliedFilters.maxPrice
        ) {
          return false
        }
        return true
      })
    : demoProperties

  return (
    <>
      <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#F8F8F8_0%,#EDF4FA_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute -left-28 top-16 h-80 w-80 rounded-full bg-accent/70 blur-3xl" />
          <div className="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        </div>

        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 xl:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary shadow-sm backdrop-blur">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-emerald-500"
                />
                Platformă imobiliară pentru toată România
              </span>

              <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-tight text-heading sm:text-5xl xl:text-[3.4rem]">
                Găsește <span className="text-primary">locul</span> în care
                următorul capitol începe.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-7 text-muted sm:text-lg">
                Apartamente, case și garsoniere atent selecționate, cu
                informații clare și contact direct cu agentul imobiliar.
              </p>

              <form
                onSubmit={handleSearch}
                aria-label="Caută proprietăți"
                className="mt-8 rounded-card border border-line bg-white/95 p-4 shadow-[0_24px_60px_-32px_rgba(12,32,49,0.35)] backdrop-blur sm:p-5"
              >
                <div
                  role="group"
                  aria-label="Tip tranzacție"
                  className="inline-flex rounded-control bg-background p-1"
                >
                  <button
                    type="button"
                    aria-pressed={transaction === 'sale'}
                    onClick={() => setTransaction('sale')}
                    className={`rounded-control px-4 py-2 text-sm font-semibold transition ${
                      transaction === 'sale'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted hover:text-heading'
                    }`}
                  >
                    Cumpărare
                  </button>
                  <button
                    type="button"
                    aria-pressed={transaction === 'rent'}
                    onClick={() => setTransaction('rent')}
                    className={`rounded-control px-4 py-2 text-sm font-semibold transition ${
                      transaction === 'rent'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-muted hover:text-heading'
                    }`}
                  >
                    Închiriere
                  </button>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-[1.15fr_1fr_1fr_auto] xl:items-end">
                  <div>
                    <label
                      htmlFor="search-city"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Oraș
                    </label>
                    <select
                      id="search-city"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Toate orașele</option>
                      {demoCities.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="search-type"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Tip proprietate
                    </label>
                    <select
                      id="search-type"
                      value={propertyType}
                      onChange={(event) => setPropertyType(event.target.value)}
                      className={inputClass}
                    >
                      <option value="">Toate tipurile</option>
                      {propertyTypes.map((item) => (
                        <option key={item} value={item}>
                          {propertyTypeLabels[item]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="search-budget"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted"
                    >
                      Buget maxim (€{transaction === 'rent' ? '/lună' : ''})
                    </label>
                    <input
                      id="search-budget"
                      type="number"
                      min="0"
                      step={transaction === 'rent' ? '50' : '5000'}
                      inputMode="numeric"
                      value={maxPrice}
                      onChange={(event) => setMaxPrice(event.target.value)}
                      placeholder={
                        transaction === 'rent' ? 'ex: 800' : 'ex: 200.000'
                      }
                      className={inputClass}
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-control bg-primary px-5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                      className="h-4 w-4"
                    >
                      <circle
                        cx="11"
                        cy="11"
                        r="6.25"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="m15.5 15.5 4 4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    Caută
                  </button>
                </div>
              </form>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -right-5 -top-5 hidden h-44 w-44 rounded-[28px] border border-primary/10 bg-white/60 backdrop-blur-sm sm:block"
              />

              <div className="relative overflow-hidden rounded-[28px] bg-slate-200 shadow-[0_36px_80px_-34px_rgba(12,32,49,0.55)]">
                <img
                  src="/images/hero-house.webp"
                  alt="Casă modernă cu grădină și piscină"
                  className="h-[400px] w-full object-cover sm:h-[480px] lg:h-[560px]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-heading/65 via-heading/5 to-transparent"
                />

                <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 text-xs font-semibold text-heading shadow-sm backdrop-blur">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                    className="h-4 w-4 text-primary"
                  >
                    <path
                      d="M12 3.75 5.25 6.5v5.25c0 4.2 2.85 7.45 6.75 8.5 3.9-1.05 6.75-4.3 6.75-8.5V6.5L12 3.75Z"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="m9.25 12 1.85 1.85 3.65-3.7"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Anunț verificat
                </span>

                <div className="absolute inset-x-4 bottom-4 rounded-card border border-white/60 bg-white/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-[320px] sm:p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-primary">
                      Selecția săptămânii
                    </span>
                    <span className="text-xs font-medium text-muted">
                      Copou, Iași
                    </span>
                  </div>
                  <p className="mt-3 text-xl font-bold tracking-tight text-heading">
                    145.000 €
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-heading">
                    Apartament modern cu 3 camere
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-line pt-3 text-xs text-muted">
                    <span>3 camere</span>
                    <span aria-hidden="true" className="text-slate-300">
                      •
                    </span>
                    <span>78 m²</span>
                    <span aria-hidden="true" className="text-slate-300">
                      •
                    </span>
                    <span>2022</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-200 pt-8 sm:mt-16 sm:grid-cols-4 sm:gap-8">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Anunțuri active
              </dt>
              <dd className="mt-1.5 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                1.200+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Orașe acoperite
              </dt>
              <dd className="mt-1.5 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                38
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Agenți verificați
              </dt>
              <dd className="mt-1.5 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                150+
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Clienți mulțumiți
              </dt>
              <dd className="mt-1.5 text-2xl font-bold tracking-tight text-heading sm:text-3xl">
                4.800+
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        id="proprietati"
        className="scroll-mt-24 bg-background py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                Selecție EstateHub
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
                Proprietăți recomandate
              </h2>
              <p className="mt-3 text-base leading-7 text-muted">
                O selecție de apartamente și case din orașele cu cele mai
                căutate zone rezidențiale.
              </p>
            </div>

            {appliedFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex w-fit items-center gap-2 rounded-control border border-line bg-white px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path
                    d="M5 5l14 14M19 5 5 19"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
                Resetează filtrele
              </button>
            ) : (
              <p className="text-sm font-medium text-muted">
                {demoProperties.length} proprietăți disponibile
              </p>
            )}
          </div>

          {filteredProperties.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-card border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-primary">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="h-6 w-6"
                >
                  <circle
                    cx="11"
                    cy="11"
                    r="6.25"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="m15.5 15.5 4 4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <h3 className="mt-4 text-lg font-semibold text-heading">
                Nu am găsit proprietăți pentru filtrele alese
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
                Încearcă un buget mai mare sau alege alt oraș ori tip de
                proprietate.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-control bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Vezi toate proprietățile
              </button>
            </div>
          )}
        </div>
      </section>

      <section
        id="cum-functioneaza"
        className="scroll-mt-24 border-y border-line bg-surface py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Simplu, clar, fără complicații
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
              De la căutare la mutare, în trei pași
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Fiecare anunț este prezentat clar, ca să iei decizia potrivită
              fără telefoane inutile și fără surprize.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <article
                key={step.number}
                className="relative rounded-card border border-line bg-background p-6 transition duration-300 hover:-translate-y-1 hover:border-primary/20 hover:bg-white hover:shadow-lg sm:p-7"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-card bg-accent text-primary">
                    {step.icon}
                  </span>
                  <span className="text-sm font-semibold tracking-[0.18em] text-slate-400">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-heading">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-muted">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-surface pb-16 pt-4 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-[28px] bg-primary px-6 py-10 text-white sm:px-10 sm:py-12 lg:px-14 lg:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10"
            >
              <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-accent/20 blur-2xl" />
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-12">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                  Pentru agenți imobiliari
                </p>
                <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  Ai proprietăți de prezentat? Adu-le în fața oamenilor
                  potriviți.
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/70 sm:text-base">
                  Creează un cont de agent și pregătește-ți portofoliul pentru
                  următorii clienți care își caută locuința.
                </p>
              </div>

              {user ? (
                <div className="rounded-card border border-white/15 bg-white/10 p-5 backdrop-blur">
                  <p className="text-base font-semibold text-white">
                    Bine ai venit, {user.name.split(' ')[0]}!
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-white/70">
                    Sesiunea ta EstateHub este activă
                    {user.role === 'agent'
                      ? ' cu un cont de agent imobiliar.'
                      : ' cu un cont de utilizator.'}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row lg:justify-end">
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center rounded-control bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Creează cont de agent
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center rounded-control border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    Intră în cont
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
