import { useState, useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  useMap
} from 'react-leaflet';
import { Plus, Minus, LocateFixed, Navigation } from 'lucide-react';

import EngineerMarker from "./EngineerMarker";
import VehicleMarker from "./VehicleMarker";
import SiteMarker from "./SiteMarker";
import MapFilters from "./MapFilters";

import "leaflet/dist/leaflet.css";

const KADIN_LAT = -6.2322;
const KADIN_LNG = 106.8317;

// Controller to ensure Leaflet recalculates bounds & tiles (eliminates gray areas)
function MapResizeController() {
  const map = useMap()
  useEffect(() => {
    map.invalidateSize()
    const timer1 = setTimeout(() => map.invalidateSize(), 80)
    const timer2 = setTimeout(() => map.invalidateSize(), 300)
    const timer3 = setTimeout(() => map.invalidateSize(), 800)
    const onResize = () => map.invalidateSize()
    window.addEventListener('resize', onResize)
    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      window.removeEventListener('resize', onResize)
    }
  }, [map])
  return null
}

// Controller with Custom Recenter & Zoom Controls inside map container at z-index: 400
function MapCustomControls({ onRecenter }) {
  const map = useMap()
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 12,
        zIndex: 400,
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      }}
    >
      {/* Recenter Button */}
      <button
        type="button"
        onClick={() => {
          map.flyTo([KADIN_LAT, KADIN_LNG], 13, { animate: true, duration: 1 })
          onRecenter?.()
        }}
        title="Reset Posisi ke Menara Kadin Indonesia"
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: '#FFFFFF',
          border: '1px solid #CBD5E1',
          boxShadow: '0 3px 10px rgba(15, 23, 42, 0.16)',
          display: 'grid',
          placeItems: 'center',
          cursor: 'pointer',
          color: '#1E3A8A',
          transition: 'all 0.15s ease'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = '#EFF6FF'
          e.currentTarget.style.borderColor = '#93C5FD'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = '#FFFFFF'
          e.currentTarget.style.borderColor = '#CBD5E1'
        }}
      >
        <LocateFixed size={18} />
      </button>

      {/* Zoom In & Out */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 8,
          overflow: 'hidden',
          border: '1px solid #CBD5E1',
          boxShadow: '0 3px 10px rgba(15, 23, 42, 0.16)'
        }}
      >
        <button
          type="button"
          onClick={() => map.zoomIn()}
          title="Zoom In"
          style={{
            width: 36,
            height: 36,
            background: '#FFFFFF',
            border: 'none',
            borderBottom: '1px solid #E2E8F0',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: '#334155'
          }}
        >
          <Plus size={16} />
        </button>
        <button
          type="button"
          onClick={() => map.zoomOut()}
          title="Zoom Out"
          style={{
            width: 36,
            height: 36,
            background: '#FFFFFF',
            border: 'none',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
            color: '#334155'
          }}
        >
          <Minus size={16} />
        </button>
      </div>
    </div>
  )
}

const mockEngineers = [
  {
    id: 1,
    name: "Budi Engineer",
    role: "Field Engineer",
    status: "ONLINE",
    lat: -6.2350,
    lng: 106.8300,
    ticket: "E/260901/0001",
    site: "Menara Kadin"
  },
  {
    id: 2,
    name: "Andi Engineer",
    role: "Field Engineer",
    status: "OFFLINE",
    lat: -6.2280,
    lng: 106.8250,
    ticket: "E/260901/0002",
    site: "Kuningan Central"
  }
];

const mockVehicles = [
  {
    id: 1,
    name: "FOSIS Vehicle 01",
    speed: "45 km/h",
    status: "MOVING",
    lat: -6.2400,
    lng: 106.8350,
    ticket: "Maintenance Route"
  }
];

const mockSites = [
  {
    id: 1,
    name: "Basecamp Menara Kadin",
    type: "HQ",
    lat: -6.2322,
    lng: 106.8317
  },
  {
    id: 2,
    name: "POP Cyber 1 Mampang",
    type: "SITE",
    lat: -6.2383,
    lng: 106.8210
  }
];

export default function FosisMap() {
  const [mapStyle, setMapStyle] = useState('real');
  const [filter, setFilter] = useState({
    engineer: true,
    vehicle: true,
    site: true
  });

  return (
    <div className="fosis-map-wrapper">
      {/* MAP CONTAINER */}
      <div
        className="fosis-map-clip"
        style={{
          position: 'relative',
          zIndex: 1,
          isolation: 'isolate',
          overflow: 'hidden',
          borderRadius: 12,
          height: 520,
          maxHeight: 520
        }}
      >
        <MapContainer
          center={[KADIN_LAT, KADIN_LNG]}
          zoom={13}
          zoomControl={false}
          scrollWheelZoom={true}
          className="fosis-map-container"
          style={{ width: '100%', height: '100%' }}
        >
          <TileLayer
            key={mapStyle}
            url={
              mapStyle === 'real'
                ? 'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}'
                : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
            }
            subdomains={mapStyle === 'real' ? ['mt0', 'mt1', 'mt2', 'mt3'] : ['a', 'b', 'c']}
            maxZoom={20}
            attribution={mapStyle === 'real' ? '&copy; Google Maps' : '&copy; OpenStreetMap contributors'}
          />

          <MapResizeController />
          <MapCustomControls onRecenter={() => {}} />

          {filter.engineer &&
            mockEngineers.map((engineer) => (
              <EngineerMarker
                key={engineer.id}
                data={engineer}
              />
            ))}

          {filter.vehicle &&
            mockVehicles.map((vehicle) => (
              <VehicleMarker
                key={vehicle.id}
                data={vehicle}
              />
            ))}

          {filter.site &&
            mockSites.map((site) => (
              <SiteMarker
                key={site.id}
                data={site}
              />
            ))}
        </MapContainer>

        {/* Floating Map Style Switcher (z-index: 400) */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 400,
            display: 'inline-flex',
            background: 'rgba(15, 23, 42, 0.88)',
            borderRadius: 10,
            padding: 3,
            gap: 3,
            backdropFilter: 'blur(6px)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
          }}
        >
          <button
            type="button"
            onClick={() => setMapStyle('real')}
            style={{
              border: 0,
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: mapStyle === 'real' ? '#2563EB' : 'transparent',
              color: mapStyle === 'real' ? '#ffffff' : '#94A3B8',
              transition: 'all 0.15s ease'
            }}
          >
            🌍 Google Maps Real
          </button>
          <button
            type="button"
            onClick={() => setMapStyle('vektor')}
            style={{
              border: 0,
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              background: mapStyle === 'vektor' ? '#2563EB' : 'transparent',
              color: mapStyle === 'vektor' ? '#ffffff' : '#94A3B8',
              transition: 'all 0.15s ease'
            }}
          >
            🗺️ Vektor
          </button>
        </div>

        {/* Floating GPS Live Badge (z-index: 400) */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            zIndex: 400,
            background: 'rgba(15, 23, 42, 0.92)',
            borderRadius: 10,
            padding: '8px 12px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backdropFilter: 'blur(4px)',
            border: '1px solid #38BDF8',
            maxWidth: '55%',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.25)'
          }}
        >
          <div
            style={{
              width: 22,
              height: 22,
              borderRadius: '50%',
              background: 'rgba(22, 163, 74, 0.3)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0
            }}
          >
            <Navigation size={12} color="#4ADE80" />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 800 }}>GPS Live</span>
              <span style={{ background: '#16A34A', fontSize: 8.5, fontWeight: 900, padding: '1px 5px', borderRadius: 4 }}>
                LIVE
              </span>
            </div>
            <div style={{ fontSize: 9.5, color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Menara Kadin • -6.2322, 106.8317
            </div>
          </div>
        </div>
      </div>

      {/* WAJIB DI LUAR fosis-map-clip */}
      <MapFilters
        filter={filter}
        setFilter={setFilter}
      />
    </div>
  );
}