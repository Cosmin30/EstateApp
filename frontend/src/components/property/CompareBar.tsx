/** Bară fixă cu proprietățile selectate pentru comparare (max. 3). */
import { useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { MAX_COMPARE, useCompare } from '../../context/CompareContext'
import { LinkButton } from '../ui/ActionButton'
import { SmartImage } from '../ui/SmartImage'

export function CompareBar() {
  const { items, remove, clear } = useCompare()
  const { pathname } = useLocation()
  if (!items.length || pathname === '/compare') return null

  return (
    <aside aria-label="Proprietăți selectate pentru comparare" className="fixed inset-x-0 bottom-0 z-[1050] border-t border-line bg-surface shadow-[0_-4px_16px_rgb(12_32_49/0.08)]">
      <div className="container-page flex flex-wrap items-center gap-3 py-3">
        <p className="text-sm font-semibold">
          Comparare <span className="text-muted">({items.length}/{MAX_COMPARE})</span>
        </p>
        <ul className="flex flex-1 flex-wrap gap-2">
          {items.map((p) => (
            <li key={p._id} className="flex items-center gap-2 rounded-control border border-line py-1 pl-1 pr-2">
              <SmartImage src={p.images[0]?.url} alt="" className="size-8 rounded" />
              <span className="max-w-40 truncate text-sm">{p.title}</span>
              <button onClick={() => remove(p._id)} aria-label={`Scoate ${p.title} din comparare`} className="text-muted hover:text-danger">
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <button onClick={clear} className="text-sm text-muted hover:text-heading">
            Golește
          </button>
          <LinkButton to="/compare" size="sm" aria-disabled={items.length < 2}>
            Compară acum
          </LinkButton>
        </div>
      </div>
    </aside>
  )
}
