import { MapContainer, TileLayer, CircleMarker, Tooltip } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
export interface MarketArea { neighborhood: string; average: number; count: number; coordinates: [number, number] }
export default function MarketMap({ areas, currency }: { areas: MarketArea[]; currency: string }) {
  const values = areas.map((a) => a.average)
  const low = Math.min(...values), high = Math.max(...values)
  return <MapContainer key={areas.map((a) => a.neighborhood).join('|')} center={areas.length ? [areas[0].coordinates[1], areas[0].coordinates[0]] : [45.94, 24.96]} zoom={12} className="h-[480px] w-full rounded-card">
    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    {areas.map((a) => {
      const ratio = high === low ? 0.5 : (a.average - low) / (high - low)
      const color = `hsl(${120 * (1 - ratio)}, 75%, 40%)`
      return <CircleMarker key={a.neighborhood} center={[a.coordinates[1], a.coordinates[0]]} radius={22} pathOptions={{ color, fillColor: color, fillOpacity: 0.55 }}>
        <Tooltip>{a.neighborhood} · {a.average} {currency}/m²</Tooltip>
      </CircleMarker>
    })}
  </MapContainer>
}
