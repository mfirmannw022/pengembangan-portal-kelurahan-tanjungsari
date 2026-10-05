'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { CircleMarker, GeoJSON, MapContainer, Popup, TileLayer } from 'react-leaflet'
import boundary from '@/lib/tanjungsari-boundary.json'
import { KELURAHAN } from '@/lib/kelurahan-data'

const bounds = L.geoJSON(boundary as unknown as GeoJSON.GeoJsonObject).getBounds()

export default function WilayahMap() {
  return (
    <MapContainer bounds={bounds} boundsOptions={{ padding: [24, 24] }} scrollWheelZoom={false} className="h-full w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <GeoJSON
        data={boundary as unknown as GeoJSON.GeoJsonObject}
        style={{ color: '#0b6e4f', weight: 3, fillColor: '#0b6e4f', fillOpacity: 0.12 }}
      />
      <CircleMarker
        center={KELURAHAN.kantorKoordinat}
        radius={9}
        pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#e0592a', fillOpacity: 1 }}
      >
        <Popup>
          <strong>Kantor Kelurahan Tanjungsari</strong>
          <br />
          RW 02, Sukomanunggal
        </Popup>
      </CircleMarker>
    </MapContainer>
  )
}
