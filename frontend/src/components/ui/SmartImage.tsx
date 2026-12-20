import { useState } from 'react'
import { Home } from 'lucide-react'

/** Imagine cu încărcare leneșă și înlocuitor dacă fișierul nu poate fi încărcat. */
export function SmartImage({ src, alt, className = '', eager = false }: { src?: string; alt: string; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-accent to-line ${className}`} role="img" aria-label={alt}>
        <Home className="size-10 text-primary/50" aria-hidden />
      </div>
    )
  }
  return <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} onError={() => setFailed(true)} className={`object-cover ${className}`} />
}
