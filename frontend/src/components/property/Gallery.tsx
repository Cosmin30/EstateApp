/** Galerie foto: imagine principală, miniaturi, navigare cu tastatura și ecran complet. */
import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import type { PropertyImage } from '../../types/property'
import { SmartImage } from '../ui/SmartImage'

export function Gallery({ images, title }: { images: PropertyImage[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [fullscreen, setFullscreen] = useState(false)
  const count = images.length

  const go = useCallback((delta: number) => setIndex((i) => (i + delta + count) % count), [count])

  useEffect(() => {
    if (!fullscreen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [fullscreen, go])

  if (!count) return <SmartImage alt={title} className="aspect-[16/9] w-full rounded-card" />

  const current = images[index]
  const arrow = 'absolute top-1/2 -translate-y-1/2 flex size-10 items-center justify-center rounded-full bg-surface/90 shadow hover:bg-surface'

  return (
    <section aria-roledescription="galerie" aria-label={`Fotografii: ${title}`}>
      <div
        className="relative overflow-hidden rounded-card"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
      >
        <SmartImage src={current.url} alt={current.alt ?? `${title} — fotografia ${index + 1}`} className="aspect-[16/9] w-full" eager />
        {count > 1 && (
          <>
            <button className={`${arrow} left-3`} onClick={() => go(-1)} aria-label="Fotografia anterioară">
              <ChevronLeft className="size-5" />
            </button>
            <button className={`${arrow} right-3`} onClick={() => go(1)} aria-label="Fotografia următoare">
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          <span className="rounded-full bg-heading/70 px-3 py-1 text-xs font-medium text-white" aria-live="polite">
            {index + 1} / {count}
          </span>
          <button onClick={() => setFullscreen(true)} className="rounded-full bg-heading/70 p-1.5 text-white hover:bg-heading" aria-label="Vezi pe tot ecranul">
            <Expand className="size-4" />
          </button>
        </div>
      </div>
      {count > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((img, i) => (
            <li key={img.url + i}>
              <button
                onClick={() => setIndex(i)}
                aria-label={`Fotografia ${i + 1}`}
                aria-current={i === index}
                className={`block w-full overflow-hidden rounded-control ring-offset-2 ${i === index ? 'ring-2 ring-primary' : 'opacity-75 hover:opacity-100'}`}
              >
                <SmartImage src={img.url} alt="" className="aspect-[4/3] w-full" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {fullscreen && (
        <div role="dialog" aria-modal="true" aria-label="Galerie pe tot ecranul" className="fixed inset-0 z-[1300] flex items-center justify-center bg-heading/95 p-4">
          <SmartImage src={current.url} alt={current.alt ?? title} className="max-h-full max-w-full rounded-card object-contain" eager />
          <button onClick={() => setFullscreen(false)} className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" aria-label="Închide galeria" autoFocus>
            <X className="size-6" />
          </button>
          {count > 1 && (
            <>
              <button className={`${arrow} left-4`} onClick={() => go(-1)} aria-label="Fotografia anterioară">
                <ChevronLeft className="size-5" />
              </button>
              <button className={`${arrow} right-4`} onClick={() => go(1)} aria-label="Fotografia următoare">
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}
