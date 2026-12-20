/** Calculator de credit ipotecar (provocare): rata lunară pe baza prețului, avansului, dobânzii și perioadei. */
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Info } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { calculateMortgage, validateMortgage, type MortgageInput } from '../utils/mortgage'
import { formatPrice } from '../utils/format'
import { PageHeader } from '../components/ui/PageHeader'
import { LinkButton } from '../components/ui/ActionButton'

const num = (v: string | null, fallback: number) => (v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : fallback)

export function MortgageCalculatorPage() {
  useDocumentTitle('Calculator credit ipotecar')
  const [sp] = useSearchParams()
  const initialPrice = num(sp.get('price'), 150_000)
  const [values, setValues] = useState({
    price: String(initialPrice),
    downPayment: String(Math.round(initialPrice * 0.15)),
    annualRate: '6.5',
    years: '30',
  })
  const [showTable, setShowTable] = useState(false)

  const input: MortgageInput = {
    price: Number(values.price),
    downPayment: Number(values.downPayment),
    annualRate: Number(values.annualRate),
    years: Number(values.years),
  }
  const errors = validateMortgage(input)
  const valid = Object.keys(errors).length === 0
  const result = useMemo(() => (valid ? calculateMortgage(input) : null), [valid, input.price, input.downPayment, input.annualRate, input.years]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const setDownPercent = (pct: number) => setValues((v) => ({ ...v, downPayment: String(Math.round((Number(v.price) || 0) * (pct / 100))) }))

  const downPct = input.price > 0 ? Math.round((input.downPayment / input.price) * 100) : 0
  const principalShare = result && result.totalPaid > 0 ? (result.loanAmount / result.totalPaid) * 100 : 0

  const field = (k: keyof typeof values, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, suffix: string) => (
    <div>
      <label htmlFor={`m-${k}`} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={`m-${k}`}
          type="number"
          inputMode="decimal"
          className="input pr-14"
          value={values[k]}
          onChange={set(k)}
          aria-invalid={Boolean(errors[k])}
          aria-describedby={errors[k] ? `m-${k}-err` : undefined}
          {...props}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">{suffix}</span>
      </div>
      {errors[k] && (
        <p id={`m-${k}-err`} className="field-error">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <div className="container-page py-8">
      <PageHeader title="Calculator credit ipotecar" subtitle="Estimați rata lunară pentru achiziția unei proprietăți." />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <form className="card space-y-5 p-6" onSubmit={(e) => e.preventDefault()} noValidate aria-label="Datele creditului">
          {field('price', 'Prețul proprietății', { min: 1, step: 1000 }, 'EUR')}
          <div>
            {field('downPayment', 'Avans', { min: 0, step: 1000 }, 'EUR')}
            <div className="mt-3 flex items-center gap-3">
              <label htmlFor="m-down-pct" className="sr-only">
                Avans în procente
              </label>
              <input id="m-down-pct" type="range" min={0} max={90} step={1} value={Math.min(90, Math.max(0, downPct))} onChange={(e) => setDownPercent(Number(e.target.value))} className="flex-1 accent-primary" />
              <span className="w-12 text-right text-sm font-medium">{downPct}%</span>
            </div>
            <p className="mt-1 text-xs text-muted">Pentru creditele ipotecare, avansul minim uzual este 15%.</p>
          </div>
          {field('annualRate', 'Dobânda anuală', { min: 0, max: 30, step: 0.1 }, '%')}
          <div>
            <label htmlFor="m-years" className="label">
              Perioada
            </label>
            <select id="m-years" className="input" value={values.years} onChange={set('years')}>
              {[5, 10, 15, 20, 25, 30, 35].map((y) => (
                <option key={y} value={y}>
                  {y} ani
                </option>
              ))}
            </select>
          </div>
        </form>

        <section aria-live="polite" aria-label="Rezultat" className="space-y-6">
          <div className="rounded-card bg-primary p-6 text-white">
            <p className="text-sm text-white/80">Rata lunară estimată</p>
            <p className="mt-1 text-4xl font-bold" data-testid="monthly-payment">
              {result ? formatPrice(result.monthlyPayment) : '—'}
            </p>
            <p className="mt-1 text-sm text-white/80">{result ? `${result.months} de rate lunare egale` : 'Corectați datele pentru a vedea rezultatul.'}</p>
          </div>

          {result && (
            <>
              <dl className="grid grid-cols-2 gap-4">
                {[
                  ['Suma împrumutată', result.loanAmount],
                  ['Total dobândă', result.totalInterest],
                  ['Total de plată', result.totalPaid],
                  ['Avans', input.downPayment],
                ].map(([label, v]) => (
                  <div key={label as string} className="card p-4">
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="text-lg font-semibold">{formatPrice(v as number)}</dd>
                  </div>
                ))}
              </dl>

              <div className="card p-5">
                <p className="mb-3 text-sm font-semibold">Structura sumei rambursate</p>
                <div className="flex h-4 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`Principal ${Math.round(principalShare)}%, dobândă ${Math.round(100 - principalShare)}%`}>
                  <div className="rounded-l-full bg-primary" style={{ width: `${principalShare}%` }} />
                  <div className="flex-1 rounded-r-full bg-[#8fb3d1]" />
                </div>
                <div className="mt-3 flex justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-sm bg-primary" aria-hidden /> Principal · {Math.round(principalShare)}%
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="size-3 rounded-sm bg-[#8fb3d1]" aria-hidden /> Dobândă · {Math.round(100 - principalShare)}%
                  </span>
                </div>
              </div>

              <div className="card overflow-hidden">
                <button className="flex w-full items-center justify-between p-5 text-left text-sm font-semibold" onClick={() => setShowTable((s) => !s)} aria-expanded={showTable}>
                  Graficul de rambursare pe ani
                  <span className="text-primary">{showTable ? 'Ascunde' : 'Arată'}</span>
                </button>
                {showTable && (
                  <div className="max-h-80 overflow-y-auto border-t border-line">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-background text-left text-muted">
                        <tr>
                          <th className="px-5 py-2 font-medium">An</th>
                          <th className="px-5 py-2 text-right font-medium">Principal</th>
                          <th className="px-5 py-2 text-right font-medium">Dobândă</th>
                          <th className="px-5 py-2 text-right font-medium">Sold rămas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.schedule.map((r) => (
                          <tr key={r.year} className="border-t border-line">
                            <td className="px-5 py-2">{r.year}</td>
                            <td className="px-5 py-2 text-right">{formatPrice(r.principalPaid)}</td>
                            <td className="px-5 py-2 text-right">{formatPrice(r.interestPaid)}</td>
                            <td className="px-5 py-2 text-right font-medium">{formatPrice(r.balance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          <p className="flex gap-2 text-xs text-muted">
            <Info className="size-4 shrink-0" aria-hidden />
            Calcul orientativ cu rate egale (anuități). Nu include comisioane, asigurări sau variația dobânzii. Consultați banca pentru o ofertă exactă.
          </p>
          <LinkButton to={`/properties?transactionType=sale${result ? `&maxPrice=${input.price}` : ''}`} variant="secondary">
            Vezi proprietăți până la {formatPrice(input.price || 0)}
          </LinkButton>
        </section>
      </div>
    </div>
  )
}
