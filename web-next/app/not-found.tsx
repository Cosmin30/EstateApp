import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-6xl font-bold text-accent">404</p>
      <h1 className="mt-4 text-2xl font-bold">Pagina nu a fost găsită</h1>
      <Link href="/properties" className="btn mt-6">
        Vezi anunțurile
      </Link>
    </div>
  )
}
