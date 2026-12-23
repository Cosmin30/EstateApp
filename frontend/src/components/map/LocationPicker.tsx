import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

function Picker({ coordinates, onChange }: { coordinates: [number, number]; onChange: (p: [number, number]) => void }) {
  useMapEvents({ click: (event) => onChange([event.latlng.lng, event.latlng.lat]) })
  return <CircleMarker center={[coordinates[1], coordinates[0]]} radius={9} pathOptions={{ color: '#204660', fillOpacity: 0.8 }} />
}

export default function LocationPicker({ coordinates, onChange }: { coordinates: [number, number]; onChange: (p: [number, number]) => void }) {
  return (
    <MapContainer center={[coordinates[1], coordinates[0]]} zoom={12} className="h-72 w-full rounded-card">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Picker coordinates={coordinates} onChange={onChange} />
    </MapContainer>
  )
}
