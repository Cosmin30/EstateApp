/** Stările explicite cerute: încărcare, eroare, listă goală. */
import { AlertTriangle, SearchX } from 'lucide-react'
import { ActionButton } from './ActionButton'

export function Spinner({ label = 'Se încarcă…' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-12 text-muted">
      <span className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" aria-hidden />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      <AlertTriangle className="size-8 text-danger" aria-hidden />
      <p className="font-medium text-heading">Nu am putut încărca datele</p>
      <p className="text-sm text-muted">{message}</p>
      {onRetry && (
        <ActionButton variant="secondary" onClick={onRetry}>
          Încearcă din nou
        </ActionButton>
      )}
    </div>
  )
}

export function EmptyState({
  title,
  description,
  icon: Icon = SearchX,
  action,
}: {
  title: string
  description?: string
  icon?: React.ComponentType<{ className?: string }>
  action?: React.ReactNode
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <div className="rounded-full bg-accent p-3">
        <Icon className="size-7 text-primary" />
      </div>
      <p className="text-lg font-semibold text-heading">{title}</p>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="card animate-pulse overflow-hidden" aria-hidden>
      <div className="aspect-[4/3] bg-line/70" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-1/2 rounded bg-line" />
        <div className="h-4 w-3/4 rounded bg-line/70" />
        <div className="h-4 w-2/3 rounded bg-line/70" />
      </div>
    </div>
  )
}
