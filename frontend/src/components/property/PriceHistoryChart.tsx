/**
 * Istoricul prețului (provocare): grafic în trepte (prețul rămâne constant până la următoarea
 * modificare), cu tooltip la hover/focus și tabel echivalent pentru accesibilitate.
 */
import { useId, useMemo, useState } from 'react'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { formatDate, formatPrice } from '../../utils/format'

interface Point {
  price: number
  changedAt: string
}

const W = 640
const H = 220
const PAD = { top: 24, right: 24, bottom: 28, left: 92 }

export function PriceHistoryChart({ history, currency = 'EUR' }: { history: Point[]; currency?: string }) {
  const [active, setActive] = useState<number | null>(null)
  // Momentul „azi” de pe axa timpului, fixat la montare (randare pură)
  const [now] = useState(() => Date.now())
  const titleId = useId()

  const model = useMemo(() => {
    const points = [...history].sort((a, b) => +new Date(a.changedAt) - +new Date(b.changedAt))
    const t0 = +new Date(points[0].changedAt)
    const t1 = Math.max(now, +new Date(points[points.length - 1].changedAt) + 1)
    const prices = points.map((p) => p.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    // Limite „rotunde” pentru axă (pas de 1/2/5 × 10^k)
    const span = max - min || max * 0.1
    const raw = span / 2
    const mag = 10 ** Math.floor(Math.log10(raw))
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
    const yMin = Math.max(0, Math.floor((min - span * 0.15) / step) * step)
    const yMax = Math.ceil((max + span * 0.15) / step) * step

    const x = (t: number) => PAD.left + ((t - t0) / (t1 - t0)) * (W - PAD.left - PAD.right)
    const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * (H - PAD.top - PAD.bottom)

    const coords = points.map((p) => ({ ...p, cx: x(+new Date(p.changedAt)), cy: y(p.price) }))
    let d = `M${coords[0].cx},${coords[0].cy}`
    coords.slice(1).forEach((c) => {
      d += ` H${c.cx} V${c.cy}`
    })
    d += ` H${x(t1)}`

    const ticks: number[] = []
    for (let t = yMin; t <= yMax + step / 2; t += step) ticks.push(t)
    return { coords, d, ticks, y, endX: x(t1) }
  }, [history, now])

  if (history.length === 0) return null
  const { coords, d, ticks, y } = model
  const last = coords[coords.length - 1]
  const first = coords[0]
  const totalChange = last.price - first.price
  const tip = active !== null ? coords[active] : null

  return (
    <figure aria-labelledby={titleId}>
      <figcaption id={titleId} className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold">Istoricul prețului</span>
        {coords.length > 1 && totalChange !== 0 && (
          <span className={`inline-flex items-center gap-1 text-sm font-medium ${totalChange < 0 ? 'text-success' : 'text-warning'}`}>
            {totalChange < 0 ? <TrendingDown className="size-4" aria-hidden /> : <TrendingUp className="size-4" aria-hidden />}
            {totalChange < 0 ? 'Scădere' : 'Creștere'} de {formatPrice(Math.abs(totalChange), currency)} de la publicare
          </span>
        )}
        {coords.length === 1 && <span className="text-sm text-muted">Prețul nu s-a modificat de la publicare.</span>}
      </figcaption>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Evoluția prețului: de la ${formatPrice(first.price, currency)} la ${formatPrice(last.price, currency)}`}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#E2E8F0" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="#475569">
                {formatPrice(t, currency)}
              </text>
            </g>
          ))}
          <text x={PAD.left} y={H - 8} fontSize={11} fill="#475569">
            {formatDate(first.changedAt)}
          </text>
          <text x={W - PAD.right} y={H - 8} fontSize={11} fill="#475569" textAnchor="end">
            Azi
          </text>

          <path d={d} fill="none" stroke="#204660" strokeWidth={2} strokeLinejoin="round" />
          {tip && <line x1={tip.cx} x2={tip.cx} y1={PAD.top} y2={H - PAD.bottom} stroke="#475569" strokeDasharray="3 3" strokeWidth={1} />}

          {coords.map((c, i) => (
            <g key={c.changedAt + i}>
              <circle cx={c.cx} cy={c.cy} r={5} fill="#204660" stroke="#fff" strokeWidth={2} />
              {/* zonă de interacțiune mai mare decât marcajul */}
              <circle
                cx={c.cx}
                cy={c.cy}
                r={16}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${formatDate(c.changedAt)}: ${formatPrice(c.price, currency)}`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className="cursor-pointer focus:outline-none"
              />
            </g>
          ))}
          {/* etichetă directă doar pentru valoarea curentă */}
          <text x={last.cx - 8} y={last.cy - 12} fontSize={12} fontWeight={600} fill="#0C2031" textAnchor="end">
            {formatPrice(last.price, currency)}
          </text>
        </svg>
        {tip && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-control border border-line bg-surface px-3 py-2 text-xs shadow-lg"
            style={{ left: `${(tip.cx / W) * 100}%`, top: `${(tip.cy / H) * 100}%`, marginTop: -12 }}
          >
            <p className="font-semibold text-heading">{formatPrice(tip.price, currency)}</p>
            <p className="text-muted">{formatDate(tip.changedAt)}</p>
          </div>
        )}
      </div>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-primary">Vezi tabelul modificărilor</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-muted">
            <tr>
              <th className="py-1 font-medium">Data</th>
              <th className="py-1 font-medium">Preț</th>
              <th className="py-1 font-medium">Variație</th>
            </tr>
          </thead>
          <tbody>
            {coords.map((c, i) => {
              const diff = i ? c.price - coords[i - 1].price : 0
              return (
                <tr key={c.changedAt + i} className="border-t border-line">
                  <td className="py-1.5">{formatDate(c.changedAt)}</td>
                  <td className="py-1.5 font-medium">{formatPrice(c.price, currency)}</td>
                  <td className={`py-1.5 ${diff < 0 ? 'text-success' : diff > 0 ? 'text-warning' : 'text-muted'}`}>
                    {i === 0 ? 'Preț inițial' : `${diff > 0 ? '+' : '−'}${formatPrice(Math.abs(diff), currency)}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </details>
    </figure>
  )
}
