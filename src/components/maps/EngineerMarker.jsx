import { Marker, Popup } from 'react-leaflet'
import L from 'leaflet'

const icon = L.divIcon({
  className: '',
  html: `<div style="background:#059669;border:2px solid #ffffff;color:#ffffff;font-size:10px;font-weight:900;border-radius:50%;width:30px;height:30px;display:grid;place-items:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);">ENG</div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
})

export default function EngineerMarker({ data }) {
  return (
    <Marker position={[data.lat, data.lng]} icon={icon}>
      <Popup>
        <b>{data.name}</b>
        <br />{data.role}
        <br />Status: <b style={{ color: data.status === 'ONLINE' ? '#16A34A' : '#64748B' }}>{data.status}</b>
        <br />Ticket: {data.ticket}
        <br />Site: {data.site}
      </Popup>
    </Marker>
  )
}
