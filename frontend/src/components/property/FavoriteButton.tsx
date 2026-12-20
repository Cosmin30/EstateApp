import { Heart } from 'lucide-react'
import { useFavorites } from '../../context/FavoritesContext'

export function FavoriteButton({ propertyId, variant = 'icon' }: { propertyId: string; variant?: 'icon' | 'full' }) {
  const { isFavorite, toggle } = useFavorites()
  const active = isFavorite(propertyId)
  const label = active ? 'Elimină de la favorite' : 'Adaugă la favorite'

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    void toggle(propertyId)
  }

  if (variant === 'full') {
    return (
      <button
        onClick={onClick}
        aria-pressed={active}
        className={`inline-flex h-10 items-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors ${
          active ? 'border-danger/30 bg-danger/5 text-danger' : 'border-line bg-surface hover:border-primary hover:text-primary'
        }`}
      >
        <Heart className={`size-4 ${active ? 'fill-current' : ''}`} aria-hidden />
        {active ? 'Salvat la favorite' : 'Salvează'}
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className="flex size-9 items-center justify-center rounded-full bg-surface/95 shadow-sm transition hover:scale-105"
    >
      <Heart className={`size-[18px] ${active ? 'fill-error text-danger' : 'text-heading'}`} aria-hidden />
    </button>
  )
}
