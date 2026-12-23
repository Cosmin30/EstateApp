/**
 * Harta proprietăților (Leaflet + OpenStreetMap, marcaje grupate în clustere).
 *
 * Punct de integrare cu modulul de geolocalizare al lui Cosmin: componenta primește
 * proprietățile deja filtrate de pe server și poate fi extinsă cu căutarea în zona
 * vizibilă ($geoWithin) prin callback-ul `onBoundsChange`.
 * Se încarcă leneș (React.lazy) pentru a nu îngreuna pagina inițială.
 */
import { useEffect, useMemo } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import MarkerClusterGroup from 'react-leaflet-cluster'
import L from 'leaflet'
import { Link } from 'react-router-dom'
import 'leaflet/dist/leaflet.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.css'
import 'react-leaflet-cluster/dist/assets/MarkerCluster.Default.css'
import type { Property } from '../../types/property'
import { formatListingPrice } from '../../utils/format'

export type Bounds = { north: number; south: number; east: number; west: number }

const ROMANIA_CENTER: [number, number] = [45.9432, 24.9668]

const compactPrice = (p: Property) => {
  const v = p.price
  const txt = v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : v >= 1000 ? `${Math.round(v / 1000)}k` : `${v}`
  return `${txt} €${p.transactionType === 'rent' ? '/lună' : ''}`
}

const pinIcon = (p: Property, active: boolean) =>
  L.divIcon({ className: '', html: `<span class="price-pin${active ? ' is-active' : ''}">${compactPrice(p)}</span>`, iconSize: [0, 0] })

/** Ajustează harta la marcaje când lista se schimbă. */
function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap()
  const key = points.map((p) => p.join(',')).join('|')
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) map.setView(points[0], 15)
    else map.fitBounds(L.latLngBounds(points), { padding: [40, 40], maxZoom: 15 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, map])
  return null
}

function BoundsWatcher({ onChange }: { onChange: (b: Bounds) => void }) {
  const map = useMap()
  useEffect(() => {
    const b = map.getBounds()
    onChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() })
  }, [map, onChange])
  useMapEvents({
    moveend: (e) => {
      const b = e.target.getBounds()
      onChange({ north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() })
    },
  })
  return null
}

type Props = {
  properties: Property[]
  activeId?: string | null
  className?: string
  zoom?: number
  cluster?: boolean
  onBoundsChange?: (b: Bounds) => void
  fitToProperties?: boolean
}

export default function PropertyMap({ properties, activeId, className = 'h-[480px]', zoom = 7, cluster = true, onBoundsChange, fitToProperties = true }: Props) {
  const points = useMemo(
    () => properties.map((p) => [p.location.coordinates[1], p.location.coordinates[0]] as [number, number]),
    [properties],
  )

  const markers = properties.map((p, i) => (
    <Marker key={p._id} position={points[i]} icon={pinIcon(p, p._id === activeId)} zIndexOffset={p._id === activeId ? 1000 : 0} title={p.title}>
      <Popup>
        <Link to={`/properties/${p._id}`} className="block w-48">
          {p.images[0] && <img src={p.images[0].url} alt="" className="mb-2 h-24 w-full rounded object-cover" />}
          <strong className="block text-sm text-heading">{formatListingPrice(p)}</strong>
          <span className="block text-xs text-muted">{p.title}</span>
        </Link>
      </Popup>
    </Marker>
  ))

  return (
    <div className={`overflow-hidden rounded-card border border-line ${className}`}>
      <MapContainer center={points[0] ?? ROMANIA_CENTER} zoom={zoom} scrollWheelZoom className="size-full">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {cluster ? <MarkerClusterGroup chunkedLoading>{markers}</MarkerClusterGroup> : markers}
        {fitToProperties && <FitBounds points={points} />}
        {onBoundsChange && <BoundsWatcher onChange={onBoundsChange} />}
      </MapContainer>
    </div>
  )
}
