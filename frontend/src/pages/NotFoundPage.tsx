import { Home } from 'lucide-react'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { LinkButton } from '../components/ui/ActionButton'

export function NotFoundPage({ title = 'Pagina nu a fost găsită', text = 'Adresa accesată nu există sau a fost mutată.' }: { title?: string; text?: string }) {
  useDocumentTitle(title)
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <p className="text-7xl font-bold text-accent" aria-hidden>
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold">{title}</h1>
      <p className="mt-2 max-w-md text-muted">{text}</p>
      <div className="mt-6 flex gap-2">
        <LinkButton to="/">
          <Home className="size-4" aria-hidden /> Acasă
        </LinkButton>
        <LinkButton to="/properties" variant="secondary">
          Vezi anunțurile
        </LinkButton>
      </div>
    </div>
  )
}
