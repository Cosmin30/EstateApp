import { Suspense, lazy } from 'react'
import { Spinner } from '../ui/States'

const PropertyMap = lazy(() => import('./PropertyMap'))

/** Harta încărcată la cerere, cu stare de încărcare. */
export function LazyMap(props: React.ComponentProps<typeof PropertyMap>) {
  return (
    <Suspense fallback={<div className={`card flex items-center justify-center ${props.className ?? 'h-[480px]'}`}><Spinner label="Se încarcă harta…" /></div>}>
      <PropertyMap {...props} />
    </Suspense>
  )
}
