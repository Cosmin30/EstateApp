/**
 * Panoul de filtre pentru lista de anunțuri. Filtrele sunt aplicate pe server;
 * validarea de aici o reflectă pe cea din API (min ≤ max, valori pozitive).
 * Părintele îl remontează (prop `key`) când filtrele din URL se schimbă.
 */
import { useId, useState } from 'react'
import type { Facets, PropertyFilters, PropertyType, TransactionType } from '../../types/property'
import { PROPERTY_TYPE_LABELS } from '../../utils/format'
import { validateFilters } from '../../utils/filters'
import { ActionButton } from '../ui/ActionButton'

type Props = {
  value: PropertyFilters
  facets?: Facets
  onApply: (filters: PropertyFilters) => void
  onReset: () => void
}

const toNum = (v: string) => (v === '' ? undefined : Number(v))

export function FiltersPanel({ value, facets, onApply, onReset }: Props) {
  const [draft, setDraft] = useState<PropertyFilters>(value)
  const [errors, setErrors] = useState<ReturnType<typeof validateFilters>>({})
  const uid = useId()

  const set = <K extends keyof PropertyFilters>(key: K, v: PropertyFilters[K]) => setDraft((d) => ({ ...d, [key]: v }))

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const found = validateFilters(draft)
    setErrors(found)
    if (Object.keys(found).length === 0) onApply({ ...draft, sort: value.sort })
  }

  const neighborhoods = facets?.cities.find((c) => c.city === draft.city)?.neighborhoods ?? []
  const id = (name: string) => `${uid}-${name}`

  const numberInput = (key: keyof PropertyFilters, placeholder: string, label: string) => (
    <div>
      <label htmlFor={id(key)} className="sr-only">
        {label}
      </label>
      <input
        id={id(key)}
        type="number"
        inputMode="numeric"
        min={0}
        className="input"
        placeholder={placeholder}
        value={(draft[key] as number | undefined) ?? ''}
        onChange={(e) => set(key, toNum(e.target.value) as never)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? id(`${key}-err`) : undefined}
      />
      {errors[key] && (
        <p id={id(`${key}-err`)} className="field-error">
          {errors[key]}
        </p>
      )}
    </div>
  )

  return (
    <form onSubmit={submit} className="space-y-5" aria-label="Filtre de căutare" noValidate>
      <fieldset>
        <legend className="label">Tranzacție</legend>
        <div className="grid grid-cols-3 gap-1 rounded-control bg-background p-1">
          {([
            [undefined, 'Toate'],
            ['sale', 'Vânzare'],
            ['rent', 'Închiriere'],
          ] as [TransactionType | undefined, string][]).map(([v, label]) => (
            <label
              key={label}
              className={`cursor-pointer rounded-md py-1.5 text-center text-sm font-medium has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary ${
                draft.transactionType === v ? 'bg-surface text-primary shadow-sm' : 'text-muted'
              }`}
            >
              <input type="radio" name="transactionType" className="sr-only" checked={draft.transactionType === v} onChange={() => set('transactionType', v)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={id('q')} className="label">
          Cuvinte cheie
        </label>
        <input id={id('q')} className="input" placeholder="ex. Floreasca, terasă" value={draft.q ?? ''} onChange={(e) => set('q', e.target.value || undefined)} />
      </div>

      <div>
        <label htmlFor={id('type')} className="label">
          Tip proprietate
        </label>
        <select id={id('type')} className="input" value={draft.propertyType ?? ''} onChange={(e) => set('propertyType', (e.target.value || undefined) as PropertyType | undefined)}>
          <option value="">Toate tipurile</option>
          {Object.entries(PROPERTY_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={id('city')} className="label">
            Oraș
          </label>
          <select
            id={id('city')}
            className="input"
            value={draft.city ?? ''}
            onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value || undefined, neighborhood: undefined }))}
          >
            <option value="">Toate</option>
            {facets?.cities.map((c) => (
              <option key={c.city} value={c.city}>
                {c.city} ({c.count})
              </option>
            ))}
            {draft.city && !facets?.cities.some((c) => c.city === draft.city) && <option value={draft.city}>{draft.city}</option>}
          </select>
        </div>
        <div>
          <label htmlFor={id('neighborhood')} className="label">
            Cartier
          </label>
          <select
            id={id('neighborhood')}
            className="input"
            value={draft.neighborhood ?? ''}
            disabled={!draft.city}
            onChange={(e) => set('neighborhood', e.target.value || undefined)}
          >
            <option value="">Toate</option>
            {neighborhoods.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset>
        <legend className="label">Preț (EUR)</legend>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('minPrice', 'Minim', 'Preț minim')}
          {numberInput('maxPrice', 'Maxim', 'Preț maxim')}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Număr de camere</legend>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('minRooms', 'Minim', 'Camere minim')}
          {numberInput('maxRooms', 'Maxim', 'Camere maxim')}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Suprafață (m²)</legend>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('minArea', 'Minim', 'Suprafață minimă')}
          {numberInput('maxArea', 'Maxim', 'Suprafață maximă')}
        </div>
      </fieldset>

      <fieldset>
        <legend className="label">Anul construcției</legend>
        <div className="grid grid-cols-2 gap-2">
          {numberInput('minYear', 'De la', 'An construcție minim')}
          {numberInput('maxYear', 'Până la', 'An construcție maxim')}
        </div>
      </fieldset>

      <div className="flex gap-2">
        <ActionButton type="submit" className="flex-1">
          Aplică filtrele
        </ActionButton>
        <ActionButton type="button" variant="secondary" onClick={onReset}>
          Resetează
        </ActionButton>
      </div>
    </form>
  )
}
