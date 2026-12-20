import { useEffect } from 'react'

/** Setează titlul paginii (accesibilitate și SEO de bază). */
export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · EstateHub` : 'EstateHub — Anunțuri imobiliare'
  }, [title])
}
