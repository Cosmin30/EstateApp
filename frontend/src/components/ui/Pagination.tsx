import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Paginile afișate: prima, ultima și vecinii paginii curente, cu „…” între. */
function pageNumbers(current: number, total: number): (number | '…')[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…')
    out.push(p)
  })
  return out
}

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null
  const base = 'inline-flex size-10 items-center justify-center rounded-control text-sm font-medium transition-colors'
  return (
    <nav aria-label="Paginare" className="flex items-center justify-center gap-1">
      <button className={`${base} hover:bg-accent disabled:opacity-40`} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Pagina anterioară">
        <ChevronLeft className="size-4" />
      </button>
      {pageNumbers(page, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className="px-1 text-muted">
            …
          </span>
        ) : (
          <button
            key={p}
            className={`${base} ${p === page ? 'bg-primary text-white' : 'hover:bg-accent'}`}
            aria-current={p === page ? 'page' : undefined}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}
      <button className={`${base} hover:bg-accent disabled:opacity-40`} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Pagina următoare">
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}
