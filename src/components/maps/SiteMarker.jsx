import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const icon = L.divIcon({
  className: '',
  html: `<div style="background:#0F172A;border:2px solid #38BDF8;color:#38BDF8;font-size:10px;font-weight:900;border-radius:6px;width:32px;height:24px;display:grid;place-items:center;box-shadow:0 2px 8px rgba(0,0,0,0.35);">POP</div>`,
  iconSize: [32, 24],
  iconAnchor: [16, 12]
})

export default function SiteMarker({ data }) {
  return (
    <Marker position={[data.lat, data.lng]} icon={icon}>
      <Popup>
        <b>{data.name}</b>
        <br />Type: {data.type}
      </Popup>
    </Marker>
  )
}
