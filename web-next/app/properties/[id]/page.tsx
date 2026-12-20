/**
 * Pagina proprietății randată pe server (bonus SEO): metadate dinamice, Open Graph
 * și date structurate schema.org (JSON-LD) pentru motoarele de căutare.
 */
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { APP_URL, NotFoundError, type Property, SITE_URL, TX_LABEL, formatPrice, getProperty, imageUrl, listingPrice } from '@/lib/api'

type Props = { params: Promise<{ id: string }> }

async function load(id: string): Promise<Property> {
  try {
    return await getProperty(id)
  } catch (err) {
    if (err instanceof NotFoundError) notFound()
    throw err
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).id)
  const place = [p.address.neighborhood, p.address.city].filter(Boolean).join(', ')
  const description = `${TX_LABEL[p.transactionType]}: ${p.rooms} camere, ${p.area} m², ${place}. ${listingPrice(p)}.`
  return {
    title: p.title,
    description,
    alternates: { canonical: `/properties/${p._id}` },
    openGraph: { title: p.title, description, images: p.images.slice(0, 1).map((i) => ({ url: imageUrl(i.url) ?? '' })), type: 'article' },
  }
}

export default async function PropertyPage({ params }: Props) {
  const p = await load((await params).id)
  const [lng, lat] = p.location.coordinates

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: p.title,
    description: p.description,
    url: `${SITE_URL}/properties/${p._id}`,
    image: p.images.map((i) => imageUrl(i.url)),
    datePosted: p.publishedAt,
    offers: {
      '@type': 'Offer',
      price: p.price,
      priceCurrency: p.currency,
      businessFunction: p.transactionType === 'rent' ? 'http://purl.org/goodrelations/v1#LeaseOut' : 'http://purl.org/goodrelations/v1#Sell',
    },
    itemOffered: {
      '@type': p.propertyType === 'house' ? 'SingleFamilyResidence' : 'Apartment',
      numberOfRooms: p.rooms,
      floorSize: { '@type': 'QuantitativeValue', value: p.area, unitCode: 'MTK' },
      address: { '@type': 'PostalAddress', addressLocality: p.address.city, streetAddress: p.address.street, addressCountry: 'RO' },
      geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng },
    },
  }

  const facts: [string, string | number][] = [
    ['Camere', p.rooms],
    ['Suprafață', `${p.area} m²`],
    ['Preț/m²', p.pricePerSqm ? formatPrice(p.pricePerSqm, p.currency) : '—'],
    ['An construcție', p.yearBuilt ?? '—'],
    ['Băi', p.bathrooms ?? '—'],
    ['Etaj', p.floor ?? '—'],
  ]

  return (
    <article className="container-page py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <p className="text-sm font-semibold text-primary">{TX_LABEL[p.transactionType]}</p>
      <h1 className="mt-1 text-3xl font-bold tracking-tight">{p.title}</h1>
      <p className="mt-1 text-muted">{[p.address.street, p.address.neighborhood, p.address.city].filter(Boolean).join(', ')}</p>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="grid gap-2 sm:grid-cols-2">
            {p.images.slice(0, 4).map((img, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={img.url} src={imageUrl(img.url)} alt={img.alt ?? `${p.title} — fotografia ${i + 1}`} className={`w-full rounded-card bg-accent object-cover ${i === 0 ? 'aspect-[16/9] sm:col-span-2' : 'aspect-[4/3]'}`} />
            ))}
          </div>
          <dl className="card grid grid-cols-2 gap-4 p-6 sm:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          {p.description && <p className="card whitespace-pre-line p-6 leading-relaxed text-muted">{p.description}</p>}
          {p.features && p.features.length > 0 && (
            <ul className="card grid grid-cols-2 gap-2 p-6 text-sm sm:grid-cols-3">
              {p.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
          )}
          <iframe
            title="Amplasarea pe hartă"
            className="h-80 w-full rounded-card border border-border"
            loading="lazy"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.01},${lat - 0.006},${lng + 0.01},${lat + 0.006}&layer=mapnik&marker=${lat},${lng}`}
          />
        </div>
        <aside className="card h-fit space-y-3 p-6 lg:sticky lg:top-6">
          <p className="text-3xl font-bold">{listingPrice(p)}</p>
          {p.priceChange?.direction === 'down' && (
            <p className="text-sm font-medium text-success">
              Preț redus cu {p.priceChange.percent}% (de la {formatPrice(p.priceChange.previousPrice, p.currency)})
            </p>
          )}
          {p.agent && (
            <p className="text-sm text-muted">
              Agent: <strong className="text-heading">{p.agent.name}</strong>
              {p.agent.agency ? ` · ${p.agent.agency}` : ''}
            </p>
          )}
          <a href={`${APP_URL}/properties/${p._id}#contact`} className="btn w-full">
            Contactează agentul
          </a>
          <a href={`${APP_URL}/properties/${p._id}`} className="block text-center text-sm font-medium text-primary hover:underline">
            Salvează la favorite sau compară →
          </a>
        </aside>
      </div>
    </article>
  )
}
