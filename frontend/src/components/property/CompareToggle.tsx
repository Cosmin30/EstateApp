import { GitCompareArrows } from 'lucide-react'
import { MAX_COMPARE, useCompare, type CompareItem } from '../../context/CompareContext'
import { useToast } from '../../context/ToastContext'

export function CompareToggle({ property, variant = 'chip' }: { property: CompareItem; variant?: 'chip' | 'full' }) {
  const { isSelected, toggle } = useCompare()
  const toast = useToast()
  const selected = isSelected(property._id)

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!toggle(property)) toast.show(`Puteți compara maximum ${MAX_COMPARE} proprietăți`, 'error')
  }

  const base =
    variant === 'full'
      ? 'h-10 px-4 text-sm rounded-control border'
      : 'h-8 px-2.5 text-xs rounded-full border'
  return (
    <button
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex items-center gap-1.5 font-medium transition-colors ${base} ${
        selected ? 'border-primary bg-primary text-white' : 'border-line bg-surface text-heading hover:border-primary hover:text-primary'
      }`}
    >
      <GitCompareArrows className="size-3.5" aria-hidden />
      {selected ? 'În comparare' : 'Compară'}
    </button>
  )
}
